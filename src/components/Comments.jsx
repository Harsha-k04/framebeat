import { useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { niceDate } from "../lib/blog"
import { translated } from "../lib/language"
import { talk } from "../lib/talk"
import { track } from "../lib/track"

// A number for this browser, made when somebody presses "Like" for the first
// time. It only stops the same person from being counted twice.
function visitor() {
  try {
    let id = localStorage.getItem("visitor")
    if (!id) localStorage.setItem("visitor", (id = crypto.randomUUID()))
    return id
  } catch {
    return crypto.randomUUID()
  }
}
const saved = (slug) => {
  try {
    return localStorage.getItem(`like:${slug}`) === "1"
  } catch {
    return false
  }
}

async function send(body) {
  const r = await fetch("/api/comments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
  const data = await r.json().catch(() => ({}))
  if (!r.ok || data.off) throw new Error(data.error ?? "failed")
  return data
}

export default function Comments({ post, color }) {
  const t = talk[post.language] ?? talk.en
  const [page, setPage] = useState(null)
  const [liked, setLiked] = useState(false)
  const [busy, setBusy] = useState(false)
  const [say, setSay] = useState(null)
  const top = useRef(null)
  const opened = useRef(0)

  // Loads when the reader comes near the end of the article. The section stays
  // hidden while the comments are switched off or can't be reached.
  useEffect(() => {
    if (translated()) return
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        near.disconnect()
        fetch(`/api/comments?slug=${post.slug}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((data) => {
            if (!data || data.off || !Array.isArray(data.comments)) return
            opened.current = Date.now()
            const mine = saved(post.slug)
            setLiked(mine)
            // The count can be half a minute old. Your own like is always in it.
            setPage({ ...data, likes: Math.max(data.likes, mine ? 1 : 0) })
          })
          .catch(() => {})
      },
      { rootMargin: "800px" }
    )
    near.observe(top.current)
    return () => near.disconnect()
  }, [post.slug])

  async function like() {
    const on = !liked
    setLiked(on)
    setPage((p) => ({ ...p, likes: Math.max(0, p.likes + (on ? 1 : -1)) }))
    try {
      const { likes } = await send({ action: "like", slug: post.slug, visitor: visitor(), on })
      setPage((p) => ({ ...p, likes }))
      try {
        localStorage.setItem(`like:${post.slug}`, on ? "1" : "0")
      } catch {
        // Storage is blocked. The like still counts.
      }
      if (on) track("article_like", { article: post.slug })
    } catch {
      setLiked(!on)
      setPage((p) => ({ ...p, likes: Math.max(0, p.likes - (on ? 1 : -1)) }))
    }
  }

  async function submit(e) {
    e.preventDefault()
    const form = e.currentTarget
    const { name, text, website } = Object.fromEntries(new FormData(form))
    setBusy(true)
    setSay(null)
    try {
      const done = await send({
        action: "comment", slug: post.slug, language: post.language, name, text, website,
        seconds: (Date.now() - opened.current) / 1000,
      })
      form.reset()
      setSay({ good: true, text: t.waiting, crisis: done.crisis })
      track("article_comment", { article: post.slug })
    } catch (error) {
      const key = error.message === "name" ? "length" : error.message
      setSay({ text: ["link", "words", "spam", "length", "limit"].includes(key) ? t[key] : t.failed })
    }
    setBusy(false)
  }

  const field = "mt-2 w-full rounded-xl bg-neutral-900 border border-neutral-700 px-4 py-3 text-white focus:border-neutral-400 outline-none"

  return (
    <section ref={top} aria-label={page ? t.title : undefined} className={page ? "mt-14" : ""}>
      {page && (
        <>
          <button
            type="button"
            onClick={like}
            aria-pressed={liked}
            className="inline-flex items-center gap-3 px-5 py-3 rounded-xl bg-neutral-900 border border-neutral-700 hover:border-neutral-400 transition"
          >
            <svg viewBox="0 0 24 24" width="22" height="22" fill={liked ? color : "none"} stroke={color} strokeWidth="1.8" aria-hidden="true">
              <path d="M12 20.5S3.5 15.4 3.5 9.3A4.8 4.8 0 0 1 12 6.4a4.8 4.8 0 0 1 8.5 2.9c0 6.1-8.5 11.2-8.5 11.2Z" />
            </svg>
            {liked ? t.liked : t.like}
            {page.likes > 0 && <span className="text-neutral-400">{page.likes}</span>}
          </button>

          <h2 className="mt-12 text-2xl md:text-3xl">
            {t.title}
            {page.comments.length > 0 && ` (${page.comments.length})`}
          </h2>
          {page.comments.length ? (
            <ul className="mt-6 space-y-4">
              {page.comments.map((c) => (
                <li key={c.id} className="rounded-2xl bg-neutral-900 border border-neutral-800 p-5">
                  <p>
                    <strong className="text-white">{c.name}</strong>{" "}
                    <span className="text-sm text-neutral-500">{niceDate(c.day, post.language)}</span>
                  </p>
                  <p className="mt-2 text-neutral-300 whitespace-pre-wrap break-words">{c.text}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-neutral-400">{t.none}</p>
          )}

          <form onSubmit={submit} className="mt-8">
            <label className="block text-neutral-300">
              {t.name}
              <input name="name" required minLength={2} maxLength={40} autoComplete="nickname" className={field} />
            </label>
            <label className="mt-5 block text-neutral-300">
              {t.text}
              <textarea name="text" required minLength={3} maxLength={1000} rows={4} className={field} />
            </label>
            {/* People don't see this field. Programs fill it in. */}
            <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px]" />
            <p className="mt-4 text-sm text-neutral-400">
              {t.rules}{" "}
              <Link to="/privacy-policy" className="underline">
                {t.more}
              </Link>
            </p>
            <button type="submit" disabled={busy} className="mt-5 px-6 py-3 rounded-xl bg-white text-black font-medium disabled:opacity-60">
              {busy ? t.sending : t.send}
            </button>
            <div role="status">
              {say && <p className={`mt-4 ${say.good ? "text-green-400" : "text-amber-400"}`}>{say.text}</p>}
              {say?.crisis && <p className="mt-3 rounded-2xl border border-neutral-600 p-5">{t.crisis}</p>}
            </div>
          </form>
        </>
      )}
    </section>
  )
}
