import { useEffect, useRef, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { OwnLanguage } from "../components/LanguageMenu"
import SEO from "../components/SEO"
import { loadText, look, niceDate, posts, texts, topics } from "../lib/blog"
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

function Share({ title, url }) {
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
        Share on WhatsApp
      </a>
      <button
        type="button"
        className={button}
        onClick={() => navigator.clipboard?.writeText(url).then(() => setCopied(true))}
      >
        {copied ? "Link copied" : "Copy link"}
      </button>
    </div>
  )
}

const notes = {
  Health: "This article gives general information. It does not replace a doctor. If you feel unwell or have a health condition, ask a health professional.",
  Money: "This article gives general information, not financial advice. Rules and rates differ by country and change over time.",
}

function Article({ post }) {
  const [html, setHtml] = useState(texts[post.slug])
  const [failed, setFailed] = useState(false)
  const [, color] = look(post.category)
  const topic = topics.find((t) => t.name === post.category)
  const url = `${SITE}/blog/${post.slug}`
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
    ...posts.filter((p) => p !== post && p.category === post.category),
    ...posts.filter((p) => p.category !== post.category),
  ].slice(0, 3)

  return (
    <>
      <SEO
        title={post.title}
        description={post.description}
        path={`/blog/${post.slug}`}
        type="article"
        crumbs={[
          ["Blog", "/blog"],
          [post.title, `/blog/${post.slug}`],
        ]}
        schema={[
          {
            "@type": "BlogPosting",
            headline: post.title,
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

      <article className="max-w-3xl mx-auto px-6 pt-32 pb-16" style={{ "--a": color }}>
        <Link to="/blog" className="text-sm text-neutral-400 hover:text-white transition">
          ← All articles
        </Link>
        <p className="mt-10" style={{ color }}>
          {topic ? (
            <Link to={`/blog/topic/${topic.id}`} className="hover:underline">
              {post.category}
            </Link>
          ) : (
            post.category
          )}
        </p>
        <h1 className="mt-3 text-4xl md:text-5xl leading-tight">{post.title}</h1>
        <p className="mt-6 text-neutral-500">
          {post.updated ? `Updated ${niceDate(post.updated)}` : niceDate(post.date)}, {post.minutes} min read
        </p>
        <div className="mt-6">
          <OwnLanguage />
        </div>

        {sections.length > 2 && (
          <nav aria-label="In this article" className="mt-10 rounded-2xl bg-neutral-900 border border-neutral-800 p-6">
            <p className="text-white font-medium">In this article</p>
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
            {failed ? "The article could not load. Please refresh the page." : "Loading the article…"}
          </p>
        )}

        <div ref={end} />
        {notes[post.category] && <p className="mt-10 text-sm text-neutral-400">{notes[post.category]}</p>}
        <Share title={post.title} url={url} />
        <aside className="mt-12 rounded-2xl border border-neutral-800 bg-neutral-900 p-7">
          <p className="text-xl text-white">Need videos, ads or social media for your brand?</p>
          <p className="mt-2 text-neutral-400">Framebeat Labs makes AI videos, UGC, podcasts and brand films for clients worldwide.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link to="/services" className="px-5 py-3 rounded-xl bg-white text-black font-medium">
              See our services
            </Link>
            <Link to="/contact" className="px-5 py-3 rounded-xl border border-neutral-600 hover:border-white transition">
              Write to us
            </Link>
          </div>
        </aside>
        <p className="mt-10 text-sm text-neutral-500">
          Written by Framebeat Labs with the help of AI and checked against the linked sources. Found a mistake?{" "}
          <Link to="/contact" className="underline">
            Tell us
          </Link>
          .
        </p>
      </article>

      {more.length > 0 && (
        <section className="max-w-7xl mx-auto px-6 pb-24">
          <h2 className="text-2xl md:text-3xl">Read next</h2>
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

export default function BlogPost() {
  const { slug } = useParams()
  const post = posts.find((p) => p.slug === slug)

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
