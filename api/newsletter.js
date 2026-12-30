import crypto from "node:crypto"
import { news } from "../src/lib/news-words.js"
import { allowed, ready, same } from "./_store.js"
import { ask, canSend, isEmail, join, leave, mark } from "./_news.js"
import { esc, headers, html, HOME } from "./_html.js"

// GET                      { on: true } when the newsletter works
// POST { email, language } sends the email with the confirm button
// GET  ?do=join|leave      page behind the links in the emails
// POST ?do=join|leave      the button, or "unsubscribe" in the mail program

// The unsubscribe page presses its own button, so one click is enough. Mail
// programs that only look at the link don't run this line, so nobody is
// unsubscribed by a virus scanner.
const PRESS = "document.forms[0].submit()"
const HASH = `sha256-${crypto.createHash("sha256").update(PRESS).digest("base64")}`

export default async function handler(req, res) {
  const step = req.query.do
  if (!step) {
    const on = ready() && canSend()
    if (req.method === "GET") {
      res.setHeader("Cache-Control", "public, max-age=0, must-revalidate")
      res.setHeader("Vercel-CDN-Cache-Control", "max-age=300")
      return res.status(200).json({ on })
    }
    if (req.method !== "POST" || !on) return res.status(405).json({ error: "failed" })
    try {
      const origin = req.headers.origin
      if (origin && new URL(origin).host !== req.headers.host) return res.status(403).json({ error: "failed" })
      const { email, website, language: wanted } = req.body ?? {}
      if (website) return res.status(200).json({ sent: true })
      const address = String(email ?? "").trim()
      if (!isEmail(address)) return res.status(422).json({ error: "bad" })
      const ip = String(req.headers["x-real-ip"] ?? req.headers["x-forwarded-for"] ?? "").split(",")[0].trim()
      if (!(await allowed("news", ip, 5)) || !(await allowed("ask", address.toLowerCase(), 2)) || !(await allowed("asks", "all", 30))) {
        return res.status(429).json({ error: "limit" })
      }
      await ask(address, Object.hasOwn(news, wanted) ? wanted : "en")
      return res.status(200).json({ sent: true })
    } catch (e) {
      console.error("newsletter", e.message)
      return res.status(500).json({ error: "failed" })
    }
  }

  const language = Object.hasOwn(news, req.query.l) ? req.query.l : "en"
  const t = news[language]
  const say = (code, text) => {
    headers(res)
    return res.status(code).send(html(text, `<h1>${esc(text)}</h1><p><a href="${HOME}${language === "en" ? "" : `/${language}`}/blog">framebeatlabs.com</a></p>`, language))
  }
  const { id } = req.query
  if (!ready() || !["join", "leave"].includes(step) || typeof id !== "string" || !/^[\w-]{32}$/.test(id) || !same(req.query.t, mark(step, id))) {
    return say(403, t.old)
  }
  try {
    if (req.method === "POST") {
      if (step === "leave") {
        await leave(id)
        return say(200, t.left)
      }
      return (await join(id)) ? say(200, t.joined) : say(404, t.old)
    }
    const button = step === "join" ? t.askButton : t.leaving
    headers(res, step === "leave" && HASH)
    const target = `/api/newsletter?do=${step}&id=${id}&l=${language}&t=${encodeURIComponent(req.query.t)}`
    return res.status(200).send(
      html(button, `<h1>Framebeat Labs</h1><form method="post" action="${esc(target)}"><button class="yes">${esc(button)}</button></form>${step === "leave" ? `<script>${PRESS}</script>` : ""}`, language)
    )
  } catch (e) {
    console.error("newsletter", e.message)
    return say(500, t.failed)
  }
}
