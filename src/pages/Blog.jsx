import { useState } from "react"
import { Link, useParams } from "react-router-dom"
import SEO from "../components/SEO"
import Newsletter from "../components/Newsletter"
import { ServiceIcon } from "../components/ServiceMotion"
import { address, german, inTopic, look, nameOf, niceDate, posts, postsIn, topics } from "../lib/blog"
import { own } from "../lib/blog-languages"
import { tools } from "../lib/tools"
import "./blog.css"

const STEP = 12

export function PostCard({ post, big }) {
  const [scene, color] = look(post.category)
  const de = post.language === "de"
  const t = own[post.language]?.words

  return (
    <Link
      to={address(post)}
      className={`group overflow-hidden rounded-3xl border border-neutral-800 bg-neutral-900 hover:border-neutral-600 transition ${
        big ? "grid md:grid-cols-2" : "flex flex-col"
      }`}
      style={{ "--a": color }}
    >
      <div className={`cover ${big ? "md:aspect-auto md:h-full" : ""}`}>
        <ServiceIcon scene={scene} />
      </div>

      <div className={big ? "p-7 md:p-12" : "p-7 flex-1 flex flex-col"}>
        <span className="text-sm" style={{ color }}>
          {nameOf(post)}
        </span>
        <h2 className={`mt-3 leading-tight ${big ? "text-3xl md:text-4xl" : "text-xl"}`}>{post.title}</h2>
        <p className="mt-4 text-neutral-400">{post.description}</p>
        <p className={`text-sm text-neutral-500 ${big ? "mt-8" : "mt-auto pt-6"}`}>
          {post.updated ? `${t?.updated ?? (de ? "Aktualisiert am" : "Updated")} ${niceDate(post.updated, post.language)}` : niceDate(post.date, post.language)}, {post.minutes}{" "}
          {t?.minutes ?? (de ? "Min. Lesezeit" : "min read")}
        </p>
      </div>
    </Link>
  )
}

export default function Blog() {
  const [category, setCategory] = useState("All")
  const [search, setSearch] = useState("")
  const [shown, setShown] = useState(STEP)

  const words = search.toLowerCase().split(/\s+/).filter(Boolean)
  const found = posts.filter(
    (p) =>
      (category === "All" || p.category === category) &&
      words.every((w) => `${p.title} ${p.description} ${p.category}`.toLowerCase().includes(w))
  )
  const plain = category === "All" && !words.length
  const list = plain ? found.slice(1) : found

  return (
    <>
      <SEO
        title="Blog: Sports, Health, Money, Films, Games & YouTube | Framebeat"
        description="New articles every day on sports rules, health habits, money basics, films, games, YouTube and AI video. Simple words, with sources."
        path="/blog"
        crumbs={[["Blog", "/blog"]]}
      />

      <div className="max-w-7xl mx-auto px-6 pt-32 pb-24">
        <h1 className="text-4xl md:text-6xl tracking-tight">The Framebeat blog</h1>
        <p className="mt-5 text-lg text-neutral-400 max-w-2xl">
          Clear answers about sports, health, money, films, games and making videos. New articles every day.
        </p>
        {german.length > 0 && (
          <Link to="/de/blog" lang="de" translate="no" className="mt-5 inline-block underline text-neutral-300 hover:text-white">
            Artikel auf Deutsch lesen
          </Link>
        )}
        <div translate="no" className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
          {Object.entries(own)
            .filter(([code]) => postsIn(code).length)
            .map(([code, { read }]) => (
              <Link key={code} to={`/${code}/blog`} lang={code} className="underline text-neutral-300 hover:text-white">
                {read}
              </Link>
            ))}
        </div>

        <nav aria-label="Topics" className="mt-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {topics
            .filter((t) => inTopic(t).length)
            .slice(0, 6)
            .map((t) => (
              <Link
                key={t.id}
                to={`/blog/topic/${t.id}`}
                className="rounded-2xl border border-neutral-800 bg-neutral-900 hover:border-neutral-600 transition p-5"
              >
                <span style={{ color: look(t.name)[1] }}>
                  <ServiceIcon scene={look(t.name)[0]} />
                </span>
                <span className="mt-3 block text-lg">{t.name}</span>
              </Link>
            ))}
        </nav>

        {plain && posts[0] && (
          <div className="mt-12">
            <PostCard post={posts[0]} big />
          </div>
        )}

        <div className="mt-14 flex flex-wrap gap-3 items-center">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search articles"
            aria-label="Search articles"
            className="w-full md:w-72 rounded-xl bg-neutral-900 border border-neutral-700 px-4 py-3"
          />
          {["All", ...new Set(posts.map((p) => p.category))].map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={c === category}
              onClick={() => {
                setCategory(c)
                setShown(STEP)
              }}
              className={`rounded-xl px-4 py-3 text-sm transition ${
                c === category ? "bg-white text-black" : "bg-neutral-900 text-neutral-300 hover:bg-neutral-800"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="mt-10 grid md:grid-cols-2 xl:grid-cols-3 gap-7">
          {list.slice(0, shown).map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
        {!found.length && <p className="mt-6 text-neutral-400">No article found. Try another word.</p>}

        {list.length > shown && (
          <button
            type="button"
            onClick={() => setShown(shown + STEP)}
            className="mt-12 px-8 py-4 border border-neutral-700 rounded-xl hover:border-neutral-400 transition"
          >
            Show more articles
          </button>
        )}

        <Newsletter />

        <Link
          to="/tools"
          className="mt-16 block rounded-3xl border border-neutral-800 bg-neutral-900 hover:border-neutral-600 transition p-8 md:p-12"
        >
          <h2 className="text-2xl md:text-3xl">Free tools</h2>
          <p className="mt-3 text-neutral-400">
            Net run rate, match fixtures, savings, loans, running pace, YouTube monetization, AI video prompts and more. No
            sign up.
          </p>
        </Link>
      </div>
    </>
  )
}

export function Topic() {
  const { id } = useParams()
  const topic = topics.find((t) => t.id === id)
  const list = topic ? inTopic(topic) : []

  if (!list.length) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-6">
        <SEO title="Topic not found" noindex />
        <h1 className="text-4xl">Topic not found</h1>
        <Link to="/blog" className="mt-8 px-6 py-3 bg-white text-black rounded-xl">
          See all articles
        </Link>
      </div>
    )
  }

  const [, color] = look(topic.name)
  const help = tools.filter((t) => t.group === topic.name)
  return (
    <>
      <SEO
        title={topic.title}
        description={topic.description}
        path={`/blog/topic/${id}`}
        crumbs={[
          ["Blog", "/blog"],
          [topic.name, `/blog/topic/${id}`],
        ]}
      />
      <div className="max-w-7xl mx-auto px-6 pt-32 pb-24">
        <Link to="/blog" className="text-sm text-neutral-400 hover:text-white transition">
          ← All articles
        </Link>
        <h1 className="mt-8 text-4xl md:text-6xl tracking-tight" style={{ color }}>
          {topic.name}
        </h1>
        <p className="mt-5 text-lg text-neutral-400 max-w-2xl">{topic.text}</p>
        {help.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-3">
            {help.map((t) => (
              <Link key={t.id} to={`/tools/${t.id}`} className="rounded-xl bg-neutral-900 border border-neutral-700 px-5 py-3 hover:border-neutral-400 transition">
                {t.what}
              </Link>
            ))}
          </div>
        )}
        <div className="mt-12 grid md:grid-cols-2 xl:grid-cols-3 gap-7">
          {list.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      </div>
    </>
  )
}

export function GermanBlog() {
  return (
    <div lang="de">
      <SEO
        title="Blog: Sport, Geld, Gesundheit, Filme & YouTube | Framebeat"
        description="Einfache Antworten zu Sportregeln, Geld, Gesundheit, Filmen, Spielen und YouTube. Mit Beispielen und Quellen, jede Woche neu."
        path="/de/blog"
        crumbs={[["Blog auf Deutsch", "/de/blog"]]}
      />
      <div className="max-w-7xl mx-auto px-6 pt-32 pb-24">
        <Link to="/blog" lang="en" className="text-sm text-neutral-400 hover:text-white transition">
          ← Blog in English
        </Link>
        <h1 className="mt-8 text-4xl md:text-6xl tracking-tight">Der Framebeat-Blog</h1>
        <p className="mt-5 text-lg text-neutral-400 max-w-2xl">
          Klare Antworten zu Sport, Geld, Gesundheit, Filmen, Spielen und Videos. Mit Beispielen und Quellen.
        </p>
        <div className="mt-12 grid md:grid-cols-2 xl:grid-cols-3 gap-7">
          {german.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
        <Newsletter language="de" />
      </div>
    </div>
  )
}

export function LanguageBlog({ language }) {
  const t = own[language]
  const list = postsIn(language)
  return (
    <div lang={language}>
      <SEO
        title={t.title}
        description={t.description}
        path={`/${language}/blog`}
        crumbs={[[t.crumb, `/${language}/blog`]]}
        noindex={!list.length}
      />
      <div className="max-w-7xl mx-auto px-6 pt-32 pb-24">
        <Link to="/blog" lang="en" className="text-sm text-neutral-400 hover:text-white transition">
          ← Blog in English
        </Link>
        <h1 className="mt-8 text-4xl md:text-6xl leading-tight">{t.heading}</h1>
        <p className="mt-5 text-lg text-neutral-400 max-w-2xl">{t.intro}</p>
        <div className="mt-12 grid md:grid-cols-2 xl:grid-cols-3 gap-7">
          {list.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
        <Newsletter language={language} />
      </div>
    </div>
  )
}
