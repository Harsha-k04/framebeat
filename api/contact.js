import { FieldValue } from "firebase-admin/firestore"
import { allowed, ready, store } from "./_store.js"
import { mailOwner } from "./_mail.js"
import { isEmail } from "./_news.js"
import { esc } from "./_html.js"

// POST { name, email, message, service, budget, website }
// A message counts as sent when it is stored or emailed. When the email fails,
// the message stays marked in Firestore ("contacts") and is sent again with the
// daily job, see lateContacts.

const text = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "")
const contacts = () => store().collection("contacts")

const show = (c) => `<p><b>Name:</b> ${esc(c.name)}<br><b>Email:</b> ${esc(c.email)}${c.service ? `<br><b>Needs:</b> ${esc(c.service)}` : ""}${c.budget ? `<br><b>Budget:</b> ${esc(c.budget)}` : ""}</p>
<blockquote style="white-space:pre-wrap">${esc(c.message)}</blockquote>`

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" })
  try {
    const b = req.body ?? {}
    if (b.website) return res.status(200).json({ success: true })
    const c = { name: text(b.name, 100), email: text(b.email, 120), message: text(b.message, 5000), service: text(b.service, 60), budget: text(b.budget, 60) }
    if (!c.name || !c.message || !isEmail(c.email)) return res.status(422).json({ error: "check" })

    let ref
    if (ready()) {
      const ip = String(req.headers["x-real-ip"] ?? req.headers["x-forwarded-for"] ?? "").split(",")[0].trim()
      try {
        if (!(await allowed("contact", ip, 8))) return res.status(429).json({ error: "limit" })
        ref = await contacts().add({ ...c, mailed: false, createdAt: FieldValue.serverTimestamp() })
      } catch (e) {
        console.error("contact store", e.message)
      }
    }
    const mailed = await mailOwner({
      replyTo: c.email,
      subject: `New client message: ${c.service || "Website"} (${c.name.replace(/\s+/g, " ")})`,
      html: `${show(c)}<p>Press Reply to answer ${esc(c.name)}.</p>`,
    })
    if (mailed && ref) await ref.update({ mailed: true }).catch(() => {})
    if (!mailed && !ref) return res.status(500).json({ error: "failed" })
    return res.status(200).json({ success: true })
  } catch (e) {
    console.error("contact", e.message)
    return res.status(500).json({ error: "failed" })
  }
}

// Messages whose email never went out, also those from before December 2026.
// They hold names and addresses of clients, so they only go to a Framebeat inbox.
export async function lateContacts() {
  if (!/framebeatlabs/i.test(process.env.CONTACT_RECEIVER_EMAIL ?? "")) return 0
  const docs = (await contacts().orderBy("createdAt", "desc").limit(200).get()).docs.filter((d) => d.data().mailed !== true).slice(0, 40)
  if (!docs.length) return 0
  const day = (d) => d.data().createdAt?.toDate?.().toISOString().slice(0, 10) ?? ""
  const sent = await mailOwner({
    subject: `${docs.length} contact form message${docs.length > 1 ? "s" : ""} you may have missed`,
    html: `<p>These messages came through the contact form. We are not sure that you got an email for them. To answer, write to the address in the message.</p>${docs.map((d) => `<hr><p><b>${day(d)}</b></p>${show(d.data())}`).join("")}`,
  })
  if (sent) await Promise.all(docs.map((d) => d.ref.update({ mailed: true })))
  return sent ? docs.length : 0
}
