import { useEffect, useRef, useState } from "react"
import { Link, useParams } from "react-router-dom"
import Comments from "../components/Comments"
import Newsletter from "../components/Newsletter"
import { OwnLanguage } from "../components/LanguageMenu"
import SEO from "../components/SEO"
import { address, loadText, look, nameOf, niceDate, postsIn, texts, topics } from "../lib/blog"
import { own, prefix } from "../lib/blog-languages"
import { SITE } from "../lib/company"
import { track } from "../lib/track"
import { PostCard } from "./Blog"
import "./blog.css"

function ReadBar({ color }) {
  const ref = useRef(null)

  useEffect(() => {
    const move = () => {
      const room = document.documentElement.scrollHeight - innerHeight
      if (ref.current) ref.current.style.transform = `scaleX(${room > 0 ? scrollY / room : 0})`
    }
    addEventListener("scroll", move, { passive: true })
    return () => removeEventListener("scroll", move)
  }, [])

  return <div ref={ref} className="read-bar" style={{ background: color }} />
}

function Share({ title, url, t }) {
  const [copied, setCopied] = useState(false)
  const button = "px-5 py-3 rounded-xl bg-neutral-900 border border-neutral-700 hover:border-neutral-400 transition"

  return (
    <div className="mt-12 flex flex-wrap gap-3">
      <a
        className={button}
        href={`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        {t.whatsapp}
      </a>
      <button
        type="button"
        className={button}
        onClick={() => navigator.clipboard?.writeText(url).then(() => setCopied(true))}
      >
        {copied ? t.copied : t.copy}
      </button>
    </div>
  )
}

const words = {
  en: {
    whatsapp: "Share on WhatsApp", copy: "Copy link", copied: "Link copied", all: "← All articles", inside: "In this article",
    next: "Read next", loading: "Loading the article…", failed: "The article could not load. Please refresh the page.",
    updated: "Updated", minutes: "min read", brand: "Need videos, ads or social media for your brand?",
    offer: "Framebeat Labs makes AI videos, UGC, podcasts and brand films for clients worldwide.",
    services: "See our services", write: "Write to us",
    by: "Written by Framebeat Labs with the help of AI and checked against the linked sources. Found a mistake?", tell: "Tell us",
  },
  de: {
    whatsapp: "Per WhatsApp teilen", copy: "Link kopieren", copied: "Link kopiert", all: "← Alle Artikel", inside: "In diesem Artikel",
    next: "Weiterlesen", loading: "Der Artikel wird geladen …", failed: "Der Artikel konnte nicht geladen werden. Bitte lade die Seite neu.",
    updated: "Aktualisiert am", minutes: "Min. Lesezeit", brand: "Du brauchst Videos, Werbung oder Social Media für deine Marke?",
    offer: "Framebeat Labs macht KI-Videos, UGC, Podcasts und Markenfilme für Kunden weltweit.",
    services: "Unsere Leistungen (Englisch)", write: "Schreib uns",
    by: "Geschrieben von Framebeat Labs mit Hilfe von KI und mit den verlinkten Quellen geprüft. Fehler gefunden?", tell: "Sag uns Bescheid",
  },
}

const germanNotes = {
  Health: "Dieser Artikel gibt allgemeine Informationen und ersetzt keinen Arztbesuch. Wenn du dich krank fühlst oder eine Erkrankung hast, frag eine Ärztin oder einen Arzt.",
  Money: "Dieser Artikel gibt allgemeine Informationen und ist keine Finanzberatung. Regeln und Zinsen können sich ändern.",
}

const notes = {
  Health: "This article gives general information. It does not replace a doctor. If you feel unwell or have a health condition, ask a health professional.",
  Money: "This article gives general information, not financial advice. Rules and rates differ by country and change over time.",
}

function Article({ post }) {
  const [html, setHtml] = useState(texts[post.slug])
  const [failed, setFailed] = useState(false)
  const [, color] = look(post.category)
  const de = post.language === "de"
  const mine = own[post.language]
  const t = mine?.words ?? words[post.language]
  const list = postsIn(post.language)
  const home = `${prefix(post.language)}/blog`
  const note = (mine?.notes ?? (de ? germanNotes : notes))[post.category]
  const topic = post.language === "en" && topics.find((t) => t.name === post.category)
  const url = `${SITE}${address(post)}`
  const end = useRef(null)

  useEffect(() => {
    if (!html) loadText(post.slug).then(setHtml, () => setFailed(true))
  }, [html, post.slug])

  // Counts an article as read when its last line was on the screen.
  useEffect(() => {
    const start = Date.now()
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || Date.now() - start < 20000) return
      seen.disconnect()
      track("article_read", { article: post.slug, category: post.category, seconds: Math.round((Date.now() - start) / 1000) })
    })
    seen.observe(end.current)
    return () => seen.disconnect()
  }, [post])

  const sections = [...(html ?? "").matchAll(/<h2 id="([^"]+)">(.*?)<\/h2>/g)]
  const more = [
    ...list.filter((p) => p !== post && p.category === post.category),
    ...list.filter((p) => p.category !== post.category),
  ].slice(0, 3)

  return (
    <>
      <SEO
        title={post.title}
        description={post.description}
        path={address(post)}
        type="article"
        crumbs={[
          [mine?.crumb ?? (de ? "Blog auf Deutsch" : "Blog"), home],
          [post.title, address(post)],
        ]}
        schema={[
          {
            "@type": "BlogPosting",
            headline: post.title,
            inLanguage: post.language,
            description: post.description,
            datePublished: post.date,
            dateModified: post.updated ?? post.date,
            image: `${SITE}/og-image.jpg`,
            url,
            author: { "@id": `${SITE}/#organization` },
            publisher: { "@id": `${SITE}/#organization` },
          },
        ]}
      />

      <ReadBar color={color} />

      <article lang={post.language} className="max-w-3xl mx-auto px-6 pt-32 pb-16" style={{ "--a": color }}>
        <Link to={home} className="text-sm text-neutral-400 hover:text-white transition">
          {t.all}
        </Link>
        <p className="mt-10" style={{ color }}>
          {topic ? (
            <Link to={`/blog/topic/${topic.id}`} className="hover:underline">
              {post.category}
            </Link>
          ) : (
            nameOf(post)
          )}
        </p>
        <h1 className="mt-3 text-4xl md:text-5xl leading-tight">{post.title}</h1>
        <p className="mt-6 text-neutral-500">
          {post.updated ? `${t.updated} ${niceDate(post.updated, post.language)}` : niceDate(post.date, post.language)}, {post.minutes} {t.minutes}
        </p>
        <div className="mt-6">
          <OwnLanguage />
        </div>

        {sections.length > 2 && (
          <nav aria-label={t.inside} className="mt-10 rounded-2xl bg-neutral-900 border border-neutral-800 p-6">
            <p className="text-white font-medium">{t.inside}</p>
            <ul className="mt-3 space-y-2 text-neutral-300">
              {sections.map(([, to, name]) => (
                <li key={to}>
                  <a href={`#${to}`} className="hover:underline" dangerouslySetInnerHTML={{ __html: name }} />
                </li>
              ))}
            </ul>
          </nav>
        )}

        {html ? (
          <div className="article mt-10" dangerouslySetInnerHTML={{ __html: html }} />
        ) : (
          <p className="mt-10 text-neutral-400">
            {failed ? t.failed : t.loading}
          </p>
        )}

        <div ref={end} />
        {note && <p className="mt-10 text-sm text-neutral-400">{note}</p>}
        <Share title={post.title} url={url} t={t} />
        <Newsletter language={post.language} />
        <Comments post={post} color={color} />
        <aside className="mt-12 rounded-2xl border border-neutral-800 bg-neutral-900 p-7">
          <p className="text-xl text-white">{t.brand}</p>
          <p className="mt-2 text-neutral-400">{t.offer}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link to="/services" className="px-5 py-3 rounded-xl bg-white text-black font-medium">
              {t.services}
            </Link>
            <Link to="/contact" className="px-5 py-3 rounded-xl border border-neutral-600 hover:border-white transition">
              {t.write}
            </Link>
          </div>
        </aside>
        <p className="mt-10 text-sm text-neutral-500">
          {t.by}{" "}
          <Link to="/contact" className="underline">
            {t.tell}
          </Link>
          .
        </p>
      </article>

      {more.length > 0 && (
        <section className="max-w-7xl mx-auto px-6 pb-24">
          <h2 className="text-2xl md:text-3xl" lang={post.language}>{t.next}</h2>
          <div className="mt-8 grid md:grid-cols-3 gap-7">
            {more.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        </section>
      )}
    </>
  )
}

export default function BlogPost({ language = "en" }) {
  const { slug } = useParams()
  const post = postsIn(language).find((p) => p.slug === slug)

  if (post) return <Article key={slug} post={post} />

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <SEO title="Article not found" noindex />
      <div className="text-center">
        <h1 className="text-4xl">Article not found</h1>
        <Link to="/blog" className="inline-block mt-8 px-6 py-3 bg-white text-black rounded-xl">
          See all articles
        </Link>
      </div>
    </div>
  )
}
