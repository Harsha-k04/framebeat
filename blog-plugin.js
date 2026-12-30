import fs from "node:fs"
import path from "node:path"
import { own } from "./src/lib/blog-languages.js"

// The blog. Each article is one file: content/blog/YYYY-MM-DD-page-address.md
// An article goes online on the date in its file name (Indian time), at the
// first build on or after that day. See content/blog/README.md.
const DIR = path.resolve("content/blog")
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date())

const esc = (s) => s.replace(/&(?!#?\w+;)/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
const id = (s) => s.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\u200c\u200d]+/gu, "-").replace(/^-|-$/g, "")

// Links that pay us a commission. Google asks for rel="sponsored" on them.
const paid = /^https:\/\/(fliki\.ai\/\?via=|try\.elevenlabs\.io\/|vidiq\.com\/framebeatlabs|i\.mtr\.cool\/)/

const inline = (s) =>
  esc(s)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[\s(])\*([^*]+)\*/g, "$1<em>$2</em>")
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+|\/[^)\s]*)\)/g, (_, text, to) =>
      to.startsWith("/")
        ? `<a href="${to}">${text}</a>`
        : `<a href="${to}" target="_blank" rel="${paid.test(to) ? "sponsored noopener" : "noopener noreferrer"}">${text}</a>`
    )

// Headings, paragraphs, lists, tables, > tips, **bold**, *italic* and [links](address)
function toHtml(md) {
  return md
    .trim()
    .split(/\n\s*\n/)
    .map((block) => {
      const lines = block.trim().split("\n")
      const all = (re) => lines.every((l) => re.test(l))
      const list = (re) => lines.map((l) => `<li>${inline(l.replace(re, ""))}</li>`).join("")
      const cells = (l) => l.replace(/^\||\|$/g, "").split("|").map((c) => inline(c.trim()))
      if (/^## /.test(block)) return `<h2 id="${id(block.slice(3))}">${inline(block.slice(3))}</h2>`
      if (/^### /.test(block)) return `<h3>${inline(block.slice(4))}</h3>`
      if (all(/^> /)) return `<blockquote>${inline(lines.map((l) => l.slice(2)).join(" "))}</blockquote>`
      if (all(/^- /)) return `<ul>${list(/^- /)}</ul>`
      if (all(/^\d+\. /)) return `<ol>${list(/^\d+\. /)}</ol>`
      if (all(/^\|/)) {
        const [head, , ...rows] = lines.map(cells)
        const row = (r, t) => `<tr>${r.map((c) => `<${t}>${c}</${t}>`).join("")}</tr>`
        return `<div class="table"><table><thead>${row(head, "th")}</thead><tbody>${rows.map((r) => row(r, "td")).join("")}</tbody></table></div>`
      }
      return `<p>${inline(lines.join(" "))}</p>`
    })
    .join("\n")
}

function read(file) {
  const [, date, slug] = file.match(/^(\d{4}-\d{2}-\d{2})-([a-z0-9-]+)\.md$/) ?? []
  if (!slug) throw new Error(`content/blog/${file}: name it YYYY-MM-DD-page-address.md`)
  const [, head, body] = fs.readFileSync(path.join(DIR, file), "utf8").match(/^---\n([^]*?)\n---\n([^]*)$/) ?? []
  const meta = Object.fromEntries((head ?? "").split("\n").map((l) => [l.slice(0, l.indexOf(":")).trim(), l.slice(l.indexOf(":") + 1).trim()]))
  for (const key of ["title", "description", "category"]) {
    if (!meta[key]) throw new Error(`content/blog/${file}: "${key}:" is missing at the top`)
  }
  const language = meta.language ?? "en"
  if (!["en", "de"].includes(language) && !own[language]) throw new Error(`content/blog/${file}: unknown language "${language}"`)
  return {
    file,
    html: toHtml(body),
    meta: {
      slug,
      date,
      title: meta.title,
      description: meta.description,
      category: meta.category,
      language,
      updated: meta.updated,
      minutes: Math.max(1, Math.round(body.split(/\s+/).length / 200)),
    },
  }
}

// Newest first. Later articles stay out until their day comes.
export function articles() {
  const all = fs.readdirSync(DIR).filter((f) => /^\d.*\.md$/.test(f)).map(read)
  if (new Set(all.map((a) => a.meta.slug)).size !== all.length) throw new Error("Two articles use the same page address")
  return all.filter((a) => a.meta.date <= today()).sort((a, b) => b.file.localeCompare(a.file))
}

export default function blog() {
  return {
    name: "blog",
    resolveId: (name) => (name.startsWith("virtual:blog") ? `\0${name}` : null),
    load(name) {
      if (name === "\0virtual:blog") return `export default ${JSON.stringify(articles().map((a) => a.meta))}`
      if (name === "\0virtual:blog-all") {
        return `export default ${JSON.stringify(Object.fromEntries(articles().map((a) => [a.meta.slug, a.html])))}`
      }
      if (name === "\0virtual:blog-load") {
        const row = (a) => `${JSON.stringify(a.meta.slug)}: () => import("virtual:blog/${a.meta.slug}")`
        return `export default { ${articles().map(row).join(",\n")} }`
      }
      if (name.startsWith("\0virtual:blog/")) {
        return `export default ${JSON.stringify(articles().find((a) => a.meta.slug === name.slice(14)).html)}`
      }
    },
  }
}
