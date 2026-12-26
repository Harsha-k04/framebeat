import { useState } from "react"
import { Link } from "react-router-dom"
import SEO from "../components/SEO"
import { ServiceIcon } from "../components/ServiceMotion"
import { look, niceDate, posts } from "../lib/blog"
import "./blog.css"

const STEP = 12

export function PostCard({ post, big }) {
  const [scene, color] = look(post.category)

  return (
    <Link
      to={`/blog/${post.slug}`}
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
          {post.category}
        </span>
        <h2 className={`mt-3 leading-tight ${big ? "text-3xl md:text-4xl" : "text-xl"}`}>{post.title}</h2>
        <p className="mt-4 text-neutral-400">{post.description}</p>
        <p className={`text-sm text-neutral-500 ${big ? "mt-8" : "mt-auto pt-6"}`}>
          {post.updated ? `Updated ${niceDate(post.updated)}` : niceDate(post.date)}, {post.minutes} min read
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
        title="Creator Blog: YouTube, Instagram & AI Video Tips | Framebeat Labs"
        description="A new article every day on YouTube, Instagram, AI video, UGC and podcasts. Clear answers for creators and small businesses, with sources."
        path="/blog"
        crumbs={[["Blog", "/blog"]]}
      />

      <div className="max-w-7xl mx-auto px-6 pt-32 pb-24">
        <h1 className="text-4xl md:text-6xl tracking-tight">The creator blog</h1>
        <p className="mt-5 text-lg text-neutral-400 max-w-2xl">
          Clear answers about YouTube, Instagram, AI video and earning as a creator. New article every day.
        </p>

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

        <Link
          to="/tools"
          className="mt-16 block rounded-3xl border border-neutral-800 bg-neutral-900 hover:border-neutral-600 transition p-8 md:p-12"
        >
          <h2 className="text-2xl md:text-3xl">Free tools for creators</h2>
          <p className="mt-3 text-neutral-400">
            Check your YouTube monetization, test a thumbnail or title, write a hook or an AI video prompt. No sign up.
          </p>
        </Link>
      </div>
    </>
  )
}
