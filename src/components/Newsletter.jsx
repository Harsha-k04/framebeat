import { useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { translated } from "../lib/language"
import { news } from "../lib/news-words"
import { talk } from "../lib/talk"
import { track } from "../lib/track"

// Hidden while the newsletter is switched off.
export default function Newsletter({ language = "en" }) {
  const t = news[language] ?? news.en
  const [on, setOn] = useState(false)
  const [busy, setBusy] = useState(false)
  const [say, setSay] = useState(null)
  const box = useRef(null)

  useEffect(() => {
    if (translated()) return
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        near.disconnect()
        fetch("/api/newsletter")
          .then((r) => (r.ok ? r.json() : null))
          .then((data) => setOn(data?.on === true))
          .catch(() => {})
      },
      { rootMargin: "800px" }
    )
    near.observe(box.current)
    return () => near.disconnect()
  }, [])

  async function submit(e) {
    e.preventDefault()
    const form = e.currentTarget
    setBusy(true)
    setSay(null)
    try {
      const r = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), language }),
      })
      const data = await r.json().catch(() => ({}))
      if (r.ok) {
        form.reset()
        track("newsletter_signup", { reading_language: language })
      }
      setSay({ good: r.ok, text: r.ok ? t.sent : (["bad", "limit"].includes(data.error) && t[data.error]) || t.failed })
    } catch {
      setSay({ text: t.failed })
    }
    setBusy(false)
  }

  return (
    <div ref={box} lang={language}>
      {on && (
        <aside className="mt-12 rounded-2xl border border-neutral-800 bg-neutral-900 p-7">
          <p className="text-xl text-white">{t.title}</p>
          <p className="mt-2 text-neutral-400">
            {t.text}{" "}
            <Link to="/privacy-policy" className="underline">
              {(talk[language] ?? talk.en).more}
            </Link>
          </p>
          <form onSubmit={submit} className="mt-5 flex flex-wrap gap-3">
            <input
              name="email"
              type="email"
              required
              maxLength={120}
              autoComplete="email"
              aria-label={t.email}
              placeholder={t.email}
              className="min-w-0 flex-1 basis-60 rounded-xl bg-black border border-neutral-700 px-4 py-3 text-white focus:border-neutral-400 outline-none"
            />
            {/* People don't see this field. Programs fill it in. */}
            <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px]" />
            <button type="submit" disabled={busy} className="px-6 py-3 rounded-xl bg-white text-black font-medium disabled:opacity-60">
              {t.join}
            </button>
          </form>
          <div role="status">{say && <p className={`mt-4 ${say.good ? "text-green-400" : "text-amber-400"}`}>{say.text}</p>}</div>
        </aside>
      )}
    </div>
  )
}
