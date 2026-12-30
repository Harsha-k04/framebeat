import fs from "node:fs"
import path from "node:path"
import { Resend } from "resend"
import { esc, HOME } from "./_html.js"
import { check, clean } from "./_filter.js"
import { addComment, allowed, readPage, ready, setLike, sign, tidy } from "./_store.js"

// GET  /api/comments?slug=ARTICLE           likes and approved comments
// POST { action: "like", slug, visitor, on }
// POST { action: "comment", slug, name, text, website, seconds }

const isSlug = (s) => typeof s === "string" && /^[a-z0-9-]{3,120}$/.test(s)

let known
function exists(slug) {
  try {
    known ??= new Set(fs.readdirSync(path.join(process.cwd(), "content/blog")).map((f) => f.replace(/^\d{4}-\d{2}-\d{2}-|\.md$/g, "")))
    return known.has(slug)
  } catch {
    return true
  }
}

export const listToken = (days = 30) => {
  const until = Date.now() + days * 864e5
  return `${until}.${sign(`list:${until}`)}`
}

async function tellOwner(id, c) {
  const to = process.env.CONTACT_RECEIVER_EMAIL
  if (!process.env.RESEND_API_KEY || !to) return
  const one = `${HOME}/api/moderate?id=${id}&t=${sign(`one:${id}`)}`
  const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
    from: "Framebeat blog <onboarding@resend.dev>",
    to,
    subject: `${c.reason ? "Check: " : ""}New comment on ${c.slug}`,
    html: `<p><b>${esc(c.name)}</b> wrote on <a href="${HOME}${esc(c.path)}">${esc(c.slug)}</a>:</p>
<blockquote style="white-space:pre-wrap">${esc(c.text)}</blockquote>
${c.reason ? `<p>Automatic check: <b>${esc(c.reason)}</b></p>` : "<p>Automatic check: nothing found.</p>"}
<p><a href="${one}">Approve or delete this comment</a></p>
<p><a href="${HOME}/api/moderate?list=${listToken()}">See all comments</a> (link works for 30 days)</p>
<p>Nothing is shown on the website before you approve it. Don't forward this email: its links work for everyone.</p>`,
  })
  if (error) throw new Error(error.message)
}

export default async function handler(req, res) {
  if (!ready()) return res.status(200).json({ off: true })
  try {
    if (req.method === "GET") {
      const { slug } = req.query
      if (!isSlug(slug) || !exists(slug)) return res.status(404).json({ error: "article" })
      // Vercel keeps the answer for half a minute, the browser never.
      res.setHeader("Cache-Control", "public, max-age=0, must-revalidate")
      res.setHeader("Vercel-CDN-Cache-Control", "max-age=30, stale-while-revalidate=60")
      return res.status(200).json(await readPage(slug))
    }
    if (req.method !== "POST") return res.status(405).json({ error: "method" })

    // Only from our own pages.
    const origin = req.headers.origin
    if (origin && new URL(origin).host !== req.headers.host) return res.status(403).json({ error: "origin" })

    const body = typeof req.body === "object" && req.body ? req.body : {}
    if (!isSlug(body.slug) || !exists(body.slug)) return res.status(404).json({ error: "article" })
    const ip = String(req.headers["x-real-ip"] ?? req.headers["x-forwarded-for"] ?? "").split(",")[0].trim()

    if (body.action === "like") {
      if (typeof body.visitor !== "string" || !/^[\w-]{16,64}$/.test(body.visitor)) return res.status(400).json({ error: "visitor" })
      if (!(await allowed("like", ip, 60))) return res.status(429).json({ error: "limit" })
      return res.status(200).json({ likes: await setLike(body.slug, body.visitor, body.on === true) })
    }

    if (body.action === "comment") {
      // Programs fill in the hidden field or answer within two seconds.
      if (body.website || !(Number(body.seconds) >= 2)) return res.status(200).json({ waiting: true })
      const [name, text] = [clean(body.name).replace(/\n/g, " "), clean(body.text)]
      const found = check(name, text)
      if (found.result === "block") return res.status(422).json({ error: found.reason })
      if (!(await allowed("comment", ip, 5))) return res.status(429).json({ error: "limit" })

      const language = /^[a-z]{2}$/.test(body.language) ? body.language : "en"
      const comment = { slug: body.slug, path: `${language === "en" ? "" : `/${language}`}/blog/${body.slug}`, name, text, reason: found.reason }
      const id = await addComment(comment)
      // The comment is saved. A problem with the email must not lose it.
      try {
        if (await allowed("email", "owner", 40)) await tellOwner(id, comment)
        await tidy()
      } catch (e) {
        console.error("comment email", e.message)
      }
      return res.status(200).json({ waiting: true, crisis: found.crisis === true })
    }
    return res.status(400).json({ error: "action" })
  } catch (e) {
    console.error("comments", e.message)
    return res.status(500).json({ error: "server" })
  }
}
