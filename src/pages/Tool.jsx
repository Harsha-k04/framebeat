import { useEffect, useRef, useState } from "react"
import { Link, useParams } from "react-router-dom"
import SEO from "../components/SEO"
import { TryIt } from "../components/ServiceExtra"
import ServiceMotion from "../components/ServiceMotion"
import { SITE } from "../lib/company"
import { tools } from "../lib/tools"
import PartnerBox from "../components/PartnerBox"
import { ToolNotice } from "./Terms"
import ImageCreator from "./ImageCreator"
import PhotoVideo from "./PhotoVideo"
import Voice from "./Voice"
import Darts from "./Darts"
import { Compound, Fixtures, Loan, Pace, RunRate } from "./Calculators"
import "./blog.css"

const num = (n) => n.toLocaleString("en-US")

/* ---------- YouTube monetization ---------- */

const levels = [
  { name: "Fan funding and shopping", when: "Same before and after the change", subs: 500, uploads: 3, hours: 3000, shorts: 3e6 },
  { name: "Ad income, if you join by 31 January 2027", when: "Old rule", subs: 1000, hours: 4000, shorts: 1e7 },
  { name: "Ad income, if you join from 1 February 2027", when: "New rule", subs: 1000, hours: 8000, shorts: 2e7 },
]

function Monetization() {
  const [v, setV] = useState({ subs: "", uploads: "", hours: "", shorts: "" })
  const n = Object.fromEntries(Object.entries(v).map(([k, x]) => [k, Math.max(0, Number(x) || 0)]))
  const fields = [
    ["subs", "Subscribers"],
    ["uploads", "Public uploads in the last 90 days"],
    ["hours", "Watch hours on long videos, last 365 days"],
    ["shorts", "Shorts views, last 90 days"],
  ]

  return (
    <div className="tool">
      <div className="grid sm:grid-cols-2 gap-5">
        {fields.map(([key, label]) => (
          <label key={key}>
            {label}
            <input
              type="number"
              min="0"
              inputMode="numeric"
              placeholder="0"
              value={v[key]}
              onChange={(e) => setV({ ...v, [key]: e.target.value })}
            />
          </label>
        ))}
      </div>

      <div className="mt-8 space-y-5" aria-live="polite">
        {levels.map((l) => {
          const viaShorts = n.shorts / l.shorts > n.hours / l.hours
          const parts = [
            [n.subs, l.subs, "subscribers"],
            ...(l.uploads ? [[n.uploads, l.uploads, "uploads"]] : []),
            viaShorts ? [n.shorts, l.shorts, "Shorts views"] : [n.hours, l.hours, "watch hours"],
          ]
          const left = parts.filter(([have, need]) => have < need)
          const done = Math.floor((parts.reduce((s, [have, need]) => s + Math.min(1, have / need), 0) / parts.length) * 100)
          return (
            <div key={l.name} className="rounded-2xl bg-neutral-900 border border-neutral-800 p-5">
              <h3 className="text-lg">{l.name}</h3>
              <p className="text-neutral-500">{l.when}</p>
              <div className="meter mt-4">
                <i style={{ width: `${done}%`, background: left.length ? "#ff6b6b" : "#4ade80" }} />
              </div>
              <p className="mt-3" key={left.map(String).join()}>
                {left.length
                  ? `Still needed: ${left.map(([have, need, what]) => `${num(need - have)} ${what}`).join(" and ")}.`
                  : "You reach these numbers. YouTube still checks your channel before it says yes."}
              </p>
            </div>
          )
        })}
      </div>
      <p className="mt-6 text-sm text-neutral-500">
        You need either the watch hours or the Shorts views, not both. Views in the Shorts feed do not count as watch
        hours. Numbers from{" "}
        <a className="underline" href="https://support.google.com/youtube/answer/12843009" target="_blank" rel="noopener noreferrer">
          YouTube Help
        </a>
        , checked on 26 December 2026.
      </p>
    </div>
  )
}

/* ---------- Pictures and videos, kept on the visitor's device ---------- */

function useFile() {
  const [file, setFile] = useState(null)
  useEffect(() => () => file && URL.revokeObjectURL(file.url), [file])
  return [file, (f) => f && setFile({ url: URL.createObjectURL(f), video: f.type.startsWith("video") })]
}

function Pick({ text, accept, onFile }) {
  return (
    <label className="btn">
      {text}
      <input type="file" className="pic" accept={accept} onChange={(e) => onFile(e.target.files[0])} />
    </label>
  )
}

function Thumbnails() {
  const [a, setA] = useFile()
  const [b, setB] = useFile()
  const [title, setTitle] = useState("My video title goes here")
  const [gray, setGray] = useState(false)
  const [sizes, setSizes] = useState({})
  const pair = [
    ["A", a, "#3b82f6"],
    ["B", b, "#f59e0b"],
  ]
  const views = [
    ["On a phone", "w-full max-w-[360px]"],
    ["In the list beside a video", "w-[168px]"],
  ]

  return (
    <div className="tool">
      <div className="flex flex-wrap gap-3">
        <Pick text={a ? "Change thumbnail A" : "Choose thumbnail A"} accept="image/*" onFile={setA} />
        <Pick text={b ? "Change thumbnail B" : "Choose thumbnail B"} accept="image/*" onFile={setB} />
        <button type="button" className="btn dim" aria-pressed={gray} onClick={() => setGray(!gray)}>
          {gray ? "Show colour" : "Test in black and white"}
        </button>
      </div>
      <label className="mt-6">
        Video title
        <input type="text" value={title} maxLength={100} onChange={(e) => setTitle(e.target.value)} />
      </label>

      {views.map(([name, width]) => (
        <div key={name} className="mt-9">
          <h3>{name}</h3>
          <div className="mt-4 flex flex-wrap gap-7">
            {pair.map(([letter, pic, color]) => (
              <div key={letter} className={width}>
                <div className="relative aspect-video rounded-xl overflow-hidden grid place-items-center" style={{ background: color }}>
                  {pic ? (
                    <img
                      src={pic.url}
                      alt={`Thumbnail ${letter}`}
                      className="absolute inset-0 w-full h-full object-cover"
                      style={{ filter: gray ? "grayscale(1)" : "none" }}
                      onLoad={(e) => {
                        const { naturalWidth: w, naturalHeight: h } = e.target
                        setSizes((s) => ({ ...s, [letter]: [w, h] }))
                      }}
                    />
                  ) : (
                    <span className="text-4xl font-bold text-black/50">{letter}</span>
                  )}
                  <span className="absolute right-1.5 bottom-1.5 rounded bg-black/80 px-1.5 text-xs">8:24</span>
                </div>
                <p className="mt-2 text-sm line-clamp-2 text-white">{title}</p>
              </div>
            ))}
          </div>
        </div>
      ))}

      {pair.map(([letter, pic]) => {
        const [w, h] = sizes[letter] ?? []
        if (!pic || !w) return null
        const shape = Math.abs(w / h - 16 / 9) < 0.02
        return (
          <p key={letter} className="mt-6">
            {letter} is {w} x {h} pixels.{" "}
            {!shape ? "It is not 16:9, so parts will be cut or get bars." : w < 1280 ? "The shape is right, but 1280 x 720 or more looks sharper." : "Good size and shape."}
          </p>
        )
      })}
      <ul className="mt-8 list-disc pl-5 space-y-2 text-neutral-400">
        <li>Can you read the words in the small version? If not, use fewer and bigger words.</li>
        <li>In black and white, does the main thing still stand out?</li>
        <li>Keep the bottom right corner free. The video length sits there.</li>
      </ul>
    </div>
  )
}

function ReelsSize() {
  const [file, setFile] = useFile()
  const [info, setInfo] = useState(null)
  const [view, setView] = useState("full")
  const show = { className: "absolute inset-0 w-full h-full object-contain", src: file?.url }

  let advice = ""
  if (info) {
    const r = info.w / info.h
    if (Math.abs(r - 9 / 16) < 0.01) advice = info.w >= 1080 ? "Right shape and sharp enough." : "Right shape, but 1080 x 1920 looks sharper."
    else advice = r > 1 ? "This is a wide video or picture. In Reels it gets big empty bars. Crop it to 9:16." : "This is not 9:16, so it gets bars or is cropped. Make it 1080 x 1920."
    if (info.s > 180) advice += " It is longer than 3 minutes: YouTube will not treat it as a Short, and Instagram does not suggest Reels over 3 minutes to new people."
  }

  return (
    <div className="tool grid md:grid-cols-2 gap-9 items-start">
      <div>
        <Pick text={file ? "Choose another file" : "Choose a picture or video"} accept="image/*,video/*" onFile={(f) => { setInfo(null); setFile(f) }} />
        <div className="mt-6 flex flex-wrap gap-3">
          {[["full", "With app buttons"], ["grid", "On your profile"]].map(([id, name]) => (
            <button key={id} type="button" className={view === id ? "btn" : "btn dim"} aria-pressed={view === id} onClick={() => setView(id)}>
              {name}
            </button>
          ))}
        </div>
        <p className="mt-6" key={info ? `${info.w}${info.h}` : ""}>
          {info ? `${info.w} x ${info.h} pixels${info.s ? `, ${Math.round(info.s)} seconds` : ""}. ${advice}` : "The best size for Reels, Shorts and Stories is 1080 x 1920 pixels (9:16)."}
        </p>
        <p className="mt-4 text-neutral-400">
          {view === "full"
            ? "The striped parts are where names, captions and buttons sit. Keep faces and words out of them. The exact place differs a little between phones and apps."
            : "Your profile shows only the middle of the cover, in a 3:4 shape. Keep the title there."}
        </p>
      </div>
      <div className="relative w-full max-w-[300px] mx-auto rounded-2xl overflow-hidden bg-black border border-neutral-700" style={{ aspectRatio: "9 / 16" }}>
        {file ? (
          file.video ? (
            <video {...show} muted loop playsInline autoPlay controls={false} onLoadedMetadata={(e) => setInfo({ w: e.target.videoWidth, h: e.target.videoHeight, s: e.target.duration })} />
          ) : (
            <img {...show} alt="Your file" onLoad={(e) => setInfo({ w: e.target.naturalWidth, h: e.target.naturalHeight })} />
          )
        ) : (
          <div className="absolute inset-0" style={{ background: "linear-gradient(160deg,#7c3aed,#db2777 60%,#f59e0b)" }} />
        )}
        {(view === "full" ? [{ top: 0, left: 0, right: 0, height: "14%" }, { bottom: 0, left: 0, right: 0, height: "20%" }, { top: "45%", right: 0, width: "14%", bottom: "20%" }] : [{ top: 0, left: 0, right: 0, height: "12.5%" }, { bottom: 0, left: 0, right: 0, height: "12.5%" }]).map((s, i) => (
          <div key={i} className="absolute" style={{ ...s, background: view === "full" ? "repeating-linear-gradient(45deg,#ff3b3b88 0 8px,#ff3b3b44 8px 16px)" : "#000c" }} />
        ))}
      </div>
    </div>
  )
}

/* ---------- Script timer ---------- */

const speeds = [
  ["Slow", 120],
  ["Normal", 150],
  ["Fast", 180],
]
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`

function Script() {
  const [text, setText] = useState("")
  const [speed, setSpeed] = useState(150)
  const [reading, setReading] = useState(false)
  const box = useRef(null)
  const words = text.trim() ? text.trim().split(/\s+/).length : 0
  const seconds = Math.round((words / speed) * 60)
  const fit = [15, 30, 60, 90, 180].find((s) => seconds <= s)

  useEffect(() => {
    if (!reading) return
    const el = box.current
    const start = performance.now()
    let frame
    const move = (now) => {
      const part = (now - start) / 1000 / Math.max(1, seconds)
      el.scrollTop = part * (el.scrollHeight - el.clientHeight)
      if (part < 1.05) frame = requestAnimationFrame(move)
    }
    const key = (e) => e.key === "Escape" && setReading(false)
    frame = requestAnimationFrame(move)
    addEventListener("keydown", key)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener("keydown", key)
    }
  }, [reading, seconds])

  return (
    <>
    <div className="tool">
      <label>
        Your script
        <textarea rows={8} value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste or type what you want to say" />
      </label>
      <div className="mt-5 flex flex-wrap gap-3 items-center">
        {speeds.map(([name, s]) => (
          <button key={s} type="button" className={s === speed ? "btn" : "btn dim"} aria-pressed={s === speed} onClick={() => setSpeed(s)}>
            {name}
          </button>
        ))}
        <span className="text-neutral-400">{speed} words a minute</span>
      </div>
      <p className="mt-7 text-2xl text-white" key={`${words}-${seconds}`}>
        {words} words, about {clock(seconds)}
      </p>
      {words > 0 && (
        <p className="mt-2 text-neutral-400" key={fit}>
          {fit ? `Fits in a ${fit < 120 ? `${fit} second` : "3 minute"} video.` : "Longer than 3 minutes, so it is too long for a YouTube Short."}
        </p>
      )}
      <button type="button" className="btn mt-7 disabled:opacity-40" disabled={!words} onClick={() => setReading(true)}>
        Start teleprompter
      </button>

      {reading && (
        <div className="fixed inset-0 z-[100] bg-black" role="dialog" aria-label="Teleprompter">
          <div ref={box} className="h-full overflow-y-auto px-6">
            <div className="max-w-3xl mx-auto py-[45vh] text-4xl md:text-6xl leading-snug font-semibold whitespace-pre-wrap">{text}</div>
          </div>
          <div className="absolute left-0 right-0 top-1/2 border-t border-white/25 pointer-events-none" />
          <button type="button" className="absolute top-5 right-5 rounded-xl bg-white text-black px-5 py-3 font-semibold" onClick={() => setReading(false)}>
            Close
          </button>
        </div>
      )}
    </div>
    <div className="article mt-14">
      <h2>How long does it take to say 500, 1,000 or 2,000 words?</h2>
      <div className="table">
        <table>
          <thead>
            <tr>
              <th>Words</th>
              {speeds.map(([name, s]) => (
                <th key={s}>{name}, {s} a minute</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[100, 250, 500, 800, 1000, 1200, 2000, 3000].map((n) => (
              <tr key={n}>
                <td>{n.toLocaleString("en-US")}</td>
                {speeds.map(([, s]) => (
                  <td key={s}>{clock(Math.round((n / s) * 60))}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2>Words to minutes: how to work it out</h2>
      <p>
        Divide the number of words by your speed. 600 words at 150 words a minute take 4 minutes. To find your own speed, read a text
        of 300 words aloud with a stopwatch. If it takes 2 minutes, you speak 150 words a minute.
      </p>
      <h3>What makes a speech longer than the number says?</h3>
      <p>
        Pauses, laughter, pictures and questions from the audience. For a speech in front of people, plan about 10% less text than fits.
      </p>
    </div>
    </>
  )
}

const views = {
  "youtube-monetization-checker": Monetization,
  "thumbnail-preview": Thumbnails,
  "reels-size-checker": ReelsSize,
  "script-timer": Script,
  "text-to-speech": Voice,
  "photo-to-video-maker": PhotoVideo,
  "text-to-video-maker": () => <PhotoVideo story />,
  "free-image-creator": ImageCreator,
  "beat-maker": () => <ServiceMotion scene="music" />,
  "compound-interest-calculator": Compound,
  "loan-emi-calculator": Loan,
  "net-run-rate-calculator": RunRate,
  "fixture-generator": Fixtures,
  "darts-checkout-calculator": Darts,
  "running-pace-calculator": Pace,
}

export default function Tool() {
  const { id } = useParams()
  const tool = tools.find((t) => t.id === id)

  if (!tool) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-6">
        <SEO title="Tool not found" noindex />
        <h1 className="text-4xl">Tool not found</h1>
        <Link to="/tools" className="mt-8 px-6 py-3 bg-white text-black rounded-xl">
          See all tools
        </Link>
      </div>
    )
  }

  const View = tool.tryIt ? TryIt : views[id]
  return (
    <>
      <SEO
        title={tool.title}
        description={`${tool.short} Free, no sign up, works on phone and computer.`}
        path={`/tools/${id}`}
        crumbs={[
          ["Free Tools", "/tools"],
          [tool.name, `/tools/${id}`],
        ]}
        schema={[
          {
            "@type": "WebApplication",
            name: tool.name,
            alternateName: tool.what,
            description: tool.short,
            url: `${SITE}/tools/${id}`,
            applicationCategory: tool.group ? "UtilitiesApplication" : "MultimediaApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          },
        ]}
      />
      <div className="max-w-5xl mx-auto px-6 pt-32 pb-24">
        <Link to="/tools" className="text-sm text-neutral-400 hover:text-white transition">
          ← All free tools
        </Link>
        <h1 className="mt-8 text-4xl md:text-5xl">
          <span translate="no">{tool.name}</span>
          <span className="block mt-3 text-xl md:text-2xl" style={{ color: tool.color }}>
            {tool.what}
          </span>
        </h1>
        <p className="mt-4 mb-10 text-lg text-neutral-400">{tool.short}</p>
        <View key={id} scene={tool.scene} />
        {/* These three show the box above their help text. */}
        {!["text-to-speech", "text-to-video-maker", "photo-to-video-maker"].includes(id) && <PartnerBox tool={id} />}
        <ToolNotice />
        <p className="mt-10">
          Read more:{" "}
          <Link to={tool.read[0]} className="underline text-white">
            {tool.read[1]}
          </Link>
        </p>
        <h2 className="mt-14 text-2xl">More free tools</h2>
        <div className="mt-5 flex flex-wrap gap-3">
          {tools
            .filter((t) => t !== tool)
            .map((t) => (
              <Link key={t.id} to={`/tools/${t.id}`} className="rounded-xl bg-neutral-900 border border-neutral-800 px-5 py-3 hover:border-neutral-500 transition">
                {t.what}
              </Link>
            ))}
        </div>
      </div>
    </>
  )
}
