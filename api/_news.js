import fs from "node:fs"
import path from "node:path"
import { Resend } from "resend"
import { news } from "../src/lib/news-words.js"
import { sign, store, today } from "./_store.js"
import { esc, HOME } from "./_html.js"

// The newsletter. It needs, besides the database, two settings in Vercel:
//   NEWS_RESEND_KEY  a key of the Resend account where the domain is verified
//   NEWS_FROM        Framebeat Labs <news@framebeatlabs.com>
// The contact form uses another Resend account, with RESEND_API_KEY.
// Collections:
//   blogSubscribers/HASH  { email, language, status, last, day }
//   blogNews/state        { known: { ARTICLE: day it was first seen } }

const LEGAL = "Framebeat Labs & Media LLP, 6th Floor, Sky Tower, D Space Suite No. 31, Mavoor Road Junction, Bank Road, Kozhikode, Kerala 673001, India"
// The free Resend plan sends 100 emails a day. Some are kept for the contact
// form and comments. People left out get the same articles the next day.
const PER_DAY = Number(process.env.NEWS_PER_DAY) || 50

export const canSend = () => Boolean(process.env.NEWS_FROM && process.env.NEWS_RESEND_KEY)
const mail = () => new Resend(process.env.NEWS_RESEND_KEY)
const people = () => store().collection("blogSubscribers")
const state = () => store().collection("blogNews").doc("state")

export const isEmail = (s) => typeof s === "string" && s.length <= 120 && /^[^\s@<>"',;:()[\]\\]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(s)
export const personId = (email) => sign(`person:${email.toLowerCase()}`).slice(0, 32)
export const mark = (kind, id) => sign(`${kind}:${id}`)
const link = (kind, id, language) => `${HOME}/api/newsletter?do=${kind}&id=${id}&l=${language}&t=${mark(kind, id)}`

const frame = (language, inner) => `<div lang="${language}" style="font:16px/1.6 Arial,sans-serif;color:#222;max-width:560px;margin:0 auto">${inner}
<p style="margin-top:32px;font-size:12px;color:#777">${esc(LEGAL)}<br><a href="${HOME}/privacy-policy" style="color:#777">framebeatlabs.com</a></p></div>`

async function deliver(promise) {
  const { data, error } = await promise
  if (error) throw new Error(`email: ${error.message}`)
  return data
}

// Somebody typed an address. It gets one email with a button. Nothing else is
// sent before the button is pressed.
export async function ask(email, language) {
  const id = personId(email)
  const doc = await people().doc(id).get()
  if (doc.data()?.status === "in") return
  await people().doc(id).set({ email, language, status: "asked", day: today() })
  const t = news[language]
  await deliver(
    mail().emails.send({
      from: process.env.NEWS_FROM,
      to: email,
      subject: t.askSubject,
      html: frame(language, `<p>${esc(t.ask)}</p><p><a href="${esc(link("join", id, language))}" style="display:inline-block;background:#111;color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none">${esc(t.askButton)}</a></p><p style="color:#777">${esc(t.ignore)}</p>`),
      text: `${t.ask}\n\n${t.askButton}: ${link("join", id, language)}\n\n${t.ignore}\n\n${LEGAL}`,
    })
  )
}

export async function join(id) {
  const ref = people().doc(id)
  const doc = await ref.get()
  if (!doc.exists) return false
  if (doc.data().status !== "in") {
    const known = Object.values((await state().get()).data()?.known ?? {})
    await ref.update({ status: "in", last: known.sort().at(-1) ?? "", joined: today() })
  }
  return true
}

export const leave = (id) => people().doc(id).delete()

function files() {
  const DIR = path.join(process.cwd(), "content/blog")
  const now = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date())
  return fs
    .readdirSync(DIR)
    .map((f) => [f, ...(f.match(/^(\d{4}-\d{2}-\d{2})-([a-z0-9-]+)\.md$/) ?? [])])
    .filter(([, , date]) => date && date <= now)
    .map(([file, , , slug]) => {
      const head = fs.readFileSync(path.join(DIR, file), "utf8").split("\n---")[0]
      const get = (key) => head.match(new RegExp(`^${key}: *(.*)$`, "m"))?.[1].trim()
      const language = get("language") ?? "en"
      return { slug, language, title: get("title"), description: get("description"), url: `${HOME}${language === "en" ? "" : `/${language}`}/blog/${slug}` }
    })
}

const online = async (a) => {
  try {
    return (await fetch(a.url, { method: "HEAD", signal: AbortSignal.timeout(8000) })).ok
  } catch {
    return false
  }
}

// Runs once a day. Calling it again on the same day does nothing.
export async function sendNews(isOnline = online) {
  const day = today()
  const free = await store().runTransaction(async (t) => {
    const now = (await t.get(state())).data() ?? {}
    if (now.ran === day) return null
    t.set(state(), { ran: day }, { merge: true })
    return now
  })
  if (!free) return { skipped: "already ran today" }

  const all = files()
  const first = !free.known
  const known = { ...(free.known ?? {}) }
  for (const a of all) {
    if (known[a.slug] !== undefined) continue
    // At the first run everything is old, so nobody gets forty links.
    if (first) known[a.slug] = ""
    else if (await isOnline(a)) known[a.slug] = day
  }
  await state().set({ known }, { merge: true })

  // Addresses that were never confirmed are deleted after a week.
  const week = new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10)
  const stale = await people().where("status", "==", "asked").limit(500).get()
  await Promise.all(stale.docs.filter((d) => d.data().day < week).map((d) => d.ref.delete()))

  const waiting = []
  for (const d of (await people().where("status", "==", "in").get()).docs) {
    const p = d.data()
    const fresh = all.filter((a) => a.language === p.language && known[a.slug] && known[a.slug] > (p.last ?? ""))
    if (fresh.length) waiting.push({ id: d.id, ...p, fresh: fresh.slice(-6).reverse() })
  }
  // Who waited longest comes first.
  waiting.sort((a, b) => ((a.last ?? "") < (b.last ?? "") ? -1 : 1))
  const now = waiting.slice(0, PER_DAY)
  if (now.length) {
    await deliver(
      mail().batch.send(
        now.map((p) => {
          const t = news[p.language]
          const out = link("leave", p.id, p.language)
          return {
            from: process.env.NEWS_FROM,
            to: p.email,
            subject: p.fresh.length === 1 ? p.fresh[0].title : `${t.subject}: ${p.fresh[0].title}`,
            headers: { "List-Unsubscribe": `<${out}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
            html: frame(
              p.language,
              `<h1 style="font-size:22px">${esc(t.subject)}</h1>${p.fresh
                .map((a) => `<p style="margin:22px 0"><a href="${a.url}" style="font-size:18px;font-weight:bold;color:#0b57d0">${esc(a.title)}</a><br>${esc(a.description)}</p>`)
                .join("")}<p style="font-size:13px;color:#777">${esc(t.why)} <a href="${esc(out)}" style="color:#777">${esc(t.leaving)}</a></p>`
            ),
            text: `${t.subject}\n\n${p.fresh.map((a) => `${a.title}\n${a.url}`).join("\n\n")}\n\n${t.why}\n${t.leaving}: ${out}\n\n${LEGAL}`,
          }
        })
      )
    )
    // "last" is the newest article day this person has now seen.
    await Promise.all(now.map((p) => people().doc(p.id).update({ last: day }).catch(() => {})))
  }
  return { sent: now.length, left: waiting.length - now.length }
}
