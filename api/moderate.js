import { esc, headers, html as page } from "./_html.js"
import { decide, listComments, readComment, ready, same, sign } from "./_store.js"

// The owner's page. It opens only with a link from the email. Opening a link
// changes nothing, because mail programs open links by themselves: the change
// happens when a button is pressed.
const validList = (token) => {
  const [until, mark] = String(token ?? "").split(".")
  return Number(until) > Date.now() && same(mark, sign(`list:${until}`))
}

const card = (c, list) => `<article>
<p><b>${esc(c.name)}</b> <small>${esc(c.day)}, <a href="${esc(c.path)}" target="_blank" rel="noopener">${esc(c.slug)}</a></small></p>
<p class="text">${esc(c.text)}</p>
${c.reason ? `<p class="warn">Automatic check: ${esc(c.reason)}</p>` : ""}
<form method="post" action="/api/moderate"><input type="hidden" name="id" value="${esc(c.id)}"><input type="hidden" name="t" value="${sign(`one:${c.id}`)}">
${list ? `<input type="hidden" name="list" value="${esc(list)}">` : ""}
${c.status === "waiting" ? '<button name="action" value="approve" class="yes">Approve</button>' : ""}
<button name="action" value="remove" class="no">Delete</button></form></article>`

const html = (body) => page("Comments", body)

export default async function handler(req, res) {
  headers(res)
  const say = (code, text) => res.status(code).send(html(`<h1>${esc(text)}</h1>`))
  if (!ready()) return say(503, "Comments are not set up yet.")

  try {
    if (req.method === "POST") {
      const { id, t, action, list } = req.body ?? {}
      if (typeof id !== "string" || !/^[\w-]{6,40}$/.test(id) || !same(t, sign(`one:${id}`))) return say(403, "This link is not valid.")
      if (action !== "approve" && action !== "remove") return say(400, "Unknown button.")
      const done = await decide(id, action)
      if (validList(list)) {
        res.setHeader("Location", `/api/moderate?list=${encodeURIComponent(list)}`)
        return res.status(303).end()
      }
      return say(200, !done ? "This comment is already deleted." : action === "approve" ? "Approved. It appears on the website within a minute." : "Deleted.")
    }
    if (req.method !== "GET") return say(405, "Not possible.")

    if (req.query.list) {
      if (!validList(req.query.list)) return say(403, "This link is too old. Use the link in your newest comment email.")
      const { waiting, approved } = await listComments()
      const block = (title, rows, none) => `<h2>${title} (${rows.length})</h2>${rows.map((c) => card(c, req.query.list)).join("") || `<p>${none}</p>`}`
      return res.status(200).send(html(`<h1>Blog comments</h1>${block("Waiting for you", waiting, "Nothing is waiting.")}${block("On the website", approved, "No comments yet.")}`))
    }
    const { id, t } = req.query
    if (typeof id !== "string" || !/^[\w-]{6,40}$/.test(id) || !same(t, sign(`one:${id}`))) return say(403, "This link is not valid.")
    const c = await readComment(id)
    if (!c) return say(404, "This comment is already deleted.")
    return res.status(200).send(html(`<h1>${c.status === "waiting" ? "New comment" : "This comment is on the website"}</h1>${card(c)}`))
  } catch (e) {
    console.error("moderate", e.message)
    return say(500, "Something went wrong. Please try again.")
  }
}
