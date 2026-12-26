import { useEffect, useRef, useState } from "react"
import "./ServiceMotion.css"

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

// Plays one part of the home page film in a loop, without sound.
function Clip({ from, to }) {
  const ref = useRef(null)

  useEffect(() => {
    const v = ref.current
    const src = `/video/framebeat-intro.mp4#t=${from},${to}`
    const back = () => {
      if (v.currentTime >= to - 0.12 || v.currentTime < from - 0.3) {
        v.currentTime = from
        if (!still()) v.play().catch(() => {})
      }
    }
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return v.pause()
      if (!v.getAttribute("src")) v.src = src
      if (!still()) v.play().catch(() => {})
    })
    v.addEventListener("timeupdate", back)
    v.addEventListener("pause", back)
    seen.observe(v)
    return () => {
      seen.disconnect()
      v.removeEventListener("timeupdate", back)
      v.removeEventListener("pause", back)
    }
  }, [from, to])

  return <video ref={ref} muted playsInline preload="none" aria-hidden="true" tabIndex={-1} />
}

function Brand() {
  return (
    <>
      <div className="set">
        <div className="beam" />
        <div className="floor" />
        <div className="prod">
          <i className="cap" />
          <i className="neck" />
          <i className="bot">
            <i className="shine" />
            <i className="lab" />
          </i>
        </div>
      </div>
      <div className="bar t" />
      <div className="bar b" />
      <div className="vf">
        <span className="c c1" />
        <span className="c c2" />
        <span className="c c3" />
        <span className="c c4" />
        <span className="rec">REC</span>
        <span className="foc" />
        <span className="shots">
          <em>Light</em>
          <em>Camera</em>
          <em>Your brand</em>
        </span>
      </div>
    </>
  )
}

const idea = "A presenter in a green blazer, on a real film set, talking to camera".split(" ")

function AI() {
  return (
    <>
      <div className="prompt">
        <small>Your idea</small>
        <div className="box">
          {idea.map((w, i) => (
            <span key={i} style={{ "--i": i }}>
              {w}{" "}
            </span>
          ))}
        </div>
        <div className="go">
          <i />
        </div>
      </div>
      <div className="out">
        <Clip from={6.3} to={10.5} />
        <div className="px">
          {Array.from({ length: 84 }, (_, i) => (
            <i
              key={i}
              style={{ "--h": (i * 37) % 70, "--l": (i * 53) % 34, "--d": (((i * 29) % 84) / 84) * 1.1 }}
            />
          ))}
        </div>
      </div>
    </>
  )
}

const people = [
  [190, 110, "#fda4af", "#4a1d1f"],
  [300, 372, "#fcd34d", "#2b1a10"],
  [135, 270, "#c4b5fd", "#1f1530"],
  [660, 372, "#6ee7b7", "#3b2416"],
  [772, 110, "#93c5fd", "#20140e"],
  [825, 270, "#fdba74", "#111"],
]

function Influencer() {
  return (
    <svg viewBox="0 0 960 480" preserveAspectRatio="xMidYMid meet">
      {people.map(([x, y], i) => (
        <g key={i}>
          <line className="ln" x1="480" y1="240" x2={x} y2={y} />
          <line className="pl" x1="480" y1="240" x2={x} y2={y} style={{ animationDelay: `${i * 0.12}s` }} />
        </g>
      ))}
      <circle className="ring" cx="480" cy="240" r="52" />
      <g className="hub">
        <circle cx="480" cy="240" r="54" fill="#f472b6" />
        <text x="480" y="249" textAnchor="middle" fontSize="25" fontWeight="700" fill="#2a0719">
          Brand
        </text>
      </g>
      {people.map(([x, y, bg, hair], i) => (
        <g key={i}>
          <path
            className="hrt"
            style={{ animationDelay: `${i * 0.12}s` }}
            d={`M${x + 40} ${y - 26}c-6-9-19-3-13 7l13 13 13-13c6-10-7-16-13-7z`}
          />
          <g className="av" style={{ animationDelay: `${i * 0.12}s` }}>
            <circle cx={x} cy={y} r="42" fill={bg} />
            <path d={`M${x - 27} ${y + 32}a28 24 0 0 1 54 0a42 42 0 0 1-54 0z`} fill={hair} opacity=".8" />
            <circle cx={x} cy={y - 7} r="17" fill="#d79b78" />
            <path
              d={
                i % 2
                  ? `M${x - 18} ${y - 6}a18 18 0 0 1 36 0q-18-14-36 0z`
                  : `M${x - 19} ${y + 12}v-19a19 19 0 0 1 38 0v19h-7v-18q-12-3-16-9q-3 7-9 9v18z`
              }
              fill={hair}
            />
          </g>
        </g>
      ))}
    </svg>
  )
}

const icons = {
  play: <path d="M8 5l11 7-11 7z" fill="currentColor" />,
  photo: (
    <g fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M5 17l5-5 4 4 2-2 3 3" />
    </g>
  ),
  chat: <path d="M4 5h16v11H10l-5 4v-4H4z" fill="currentColor" />,
  heart: <path d="M12 20S4 14 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 5-8 11-8 11z" fill="currentColor" />,
}
const week = [
  ["Mon", "play", "#0ea5e9", "chat", "#164e63"],
  ["Tue", "photo", "#f472b6", "heart", "#500724"],
  ["Wed", "play", "#facc15", "photo", "#713f12"],
  ["Thu", "chat", "#34d399", "play", "#064e3b"],
  ["Fri", "play", "#fb7185", "heart", "#4c0519"],
  ["Sat", "photo", "#a78bfa", "chat", "#2e1065"],
  ["Sun", "heart", "#fb923c", "play", "#431407"],
]

function Social() {
  return (
    <div className="wk">
      {week.map(([day, a, ca, b, cb], d) => (
        <div className="day" key={day} style={{ "--d": d }}>
          {day}
          <div className="p p1" style={{ background: ca, color: "#0b0b0b" }}>
            <svg viewBox="0 0 24 24">{icons[a]}</svg>
          </div>
          <div className="p p2" style={{ background: cb, color: ca }}>
            <svg viewBox="0 0 24 24">{icons[b]}</svg>
          </div>
          <span className="ok">✓</span>
        </div>
      ))}
    </div>
  )
}

function Host({ side, shirt, skin, hair, long }) {
  return (
    <div className={`host ${side}`}>
      <svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMax meet">
        <g className="bob">
          {long && <path d="M52 120a48 56 0 0 1 96 0v78H52z" fill={hair} />}
          <path d="M14 300q4-92 86-94t86 94z" fill={shirt} />
          <rect x="84" y="168" width="32" height="48" rx="14" fill={skin} />
          <ellipse cx="100" cy="128" rx="38" ry="48" fill={skin} />
          <path d="M60 122q-4-52 42-52t38 52q-10-26-34-28t-46 28z" fill={hair} />
          <path d="M55 122a45 58 0 0 1 90 0" fill="none" stroke="#e8e8e8" strokeWidth="6" />
          <rect x="48" y="116" width="17" height="34" rx="8" fill="#e8e8e8" />
          <rect x="135" y="116" width="17" height="34" rx="8" fill="#e8e8e8" />
          <g fill="#1c100b"><ellipse cx="103" cy="126" rx="4" ry="5" /><ellipse cx="122" cy="126" rx="4" ry="5" /></g>
          <path d="M104 153q10 5 17-2" stroke="#7a3b2c" strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>
        <path d="M206 300V200l-38-32" stroke="#4b4b4b" strokeWidth="7" fill="none" strokeLinejoin="round" />
        <rect x="146" y="146" width="34" height="50" rx="15" transform="rotate(-38 163 171)" fill="#262626" stroke="#6b6b6b" strokeWidth="3" />
      </svg>
    </div>
  )
}

function Podcast() {
  return (
    <>
      <div className="air">ON AIR</div>
      <div className="wave">
        {Array.from({ length: 22 }, (_, i) => (
          <i key={i} style={{ "--i": (i * 7) % 11 }} />
        ))}
      </div>
      <Host side="h1" shirt="#f0653a" skin="#c98b66" hair="#6d3418" long />
      <Host side="h2" shirt="#2b6f96" skin="#a86f4c" hair="#120c0a" />
    </>
  )
}

function Content() {
  return (
    <>
      <div className="f wide">
        <Clip from={11.2} to={15.4} />
      </div>
      <div className="f sq">
        <Clip from={11.2} to={15.4} />
      </div>
      <div className="f tall">
        <Clip from={11.2} to={15.4} />
      </div>
      <span className="t t1">16:9 YouTube</span>
      <span className="t t2">1:1 Feed</span>
      <span className="t t3">9:16 Reels</span>
      <span className="big">One shoot, every screen</span>
    </>
  )
}

const tracks = [
  ["Drum", "#4ade80", [1, 0, 0, 0, 1, 0, 0, 1]],
  ["Clap", "#facc15", [0, 0, 1, 0, 0, 0, 1, 0]],
  ["Bass", "#38bdf8", [1, 0, 1, 1, 0, 1, 0, 0]],
  ["Tune", "#f472b6", [1, 1, 0, 1, 0, 1, 1, 0]],
]
const bass = [55, 55, 65.4, 65.4, 49, 49, 73.4, 73.4]
const tune = [440, 523.3, 587.3, 659.3, 523.3, 784, 659.3, 587.3]

function hit(ctx, out, track, step, at) {
  const g = ctx.createGain()
  g.connect(out)
  if (track === 1) {
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.15, ctx.sampleRate)
    const data = buf.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    const s = ctx.createBufferSource()
    const f = ctx.createBiquadFilter()
    f.type = "highpass"
    f.frequency.value = 1300
    s.buffer = buf
    s.connect(f).connect(g)
    g.gain.setValueAtTime(0.4, at)
    g.gain.exponentialRampToValueAtTime(0.001, at + 0.14)
    s.start(at)
    return
  }
  const o = ctx.createOscillator()
  const length = [0.25, 0, 0.28, 0.45][track]
  o.type = ["sine", "", "triangle", "sine"][track]
  if (track === 0) {
    o.frequency.setValueAtTime(150, at)
    o.frequency.exponentialRampToValueAtTime(45, at + 0.12)
  } else {
    o.frequency.value = track === 2 ? bass[step] : tune[step]
  }
  o.connect(g)
  g.gain.setValueAtTime(0.0001, at)
  g.gain.exponentialRampToValueAtTime([0.9, 0, 0.55, 0.22][track], at + 0.008)
  g.gain.exponentialRampToValueAtTime(0.001, at + length)
  o.start(at)
  o.stop(at + length + 0.02)
}

function Music() {
  const [grid, setGrid] = useState(() => tracks.map((t) => t[2].map(Boolean)))
  const [now, setNow] = useState(-1)
  const [on, setOn] = useState(false)
  const live = useRef(grid)
  const audio = useRef(null)

  useEffect(() => {
    live.current = grid
  }, [grid])

  useEffect(() => {
    if (!on) return
    let step = 0
    const ctx = audio.current
    const tick = () => {
      live.current.forEach((row, t) => row[step] && hit(ctx, ctx.out, t, step, ctx.currentTime + 0.02))
      setNow(step)
      step = (step + 1) % 8
    }
    const hide = () => document.hidden && setOn(false)
    tick()
    const timer = setInterval(tick, 250)
    document.addEventListener("visibilitychange", hide)
    return () => {
      clearInterval(timer)
      document.removeEventListener("visibilitychange", hide)
      setNow(-1)
    }
  }, [on])

  useEffect(() => () => audio.current?.close(), [])

  const toggle = () => {
    if (!audio.current) {
      const ctx = new (window.AudioContext || window.webkitAudioContext)()
      ctx.out = ctx.createDynamicsCompressor()
      ctx.out.connect(ctx.destination)
      audio.current = ctx
    }
    audio.current.resume()
    setOn(!on)
  }

  return (
    <>
      <div className="top">
        <button type="button" className="play" onClick={toggle}>
          {on ? "■ Stop" : "▶ Play"}
        </button>
        <p>Make your own beat: press play, then tap the squares.</p>
      </div>
      {tracks.map(([name, color], t) => (
        <div className="row" key={name} style={{ "--c": color }}>
          <span>{name}</span>
          {grid[t].map((active, s) => (
            <button
              type="button"
              key={s}
              aria-pressed={active}
              aria-label={`${name}, step ${s + 1}`}
              className={now === s ? "now" : ""}
              onClick={() =>
                setGrid(grid.map((row, i) => (i === t ? row.map((v, j) => (j === s ? !v : v)) : row)))
              }
            />
          ))}
        </div>
      ))}
    </>
  )
}

function YouTube() {
  return (
    <>
      <div className="pl">
        <Clip from={16.2} to={21.1} />
        <div className="seek">
          <i />
        </div>
      </div>
      <div className="cap">
        Titles, thumbnails, Shorts and uploads
        <small>Planned and managed every week</small>
      </div>
      <div className="side">
        <span>Thumbnail test</span>
        <div className="ab">
          <div className="th tha">my new video</div>
          <div className="th thb">
            WATCH
            <br />
            THIS!
          </div>
        </div>
        <div className="gr">
          Keeping viewers watching
          <svg viewBox="0 0 100 60" preserveAspectRatio="none">
            <path className="old" d="M0 4C10 34 22 46 100 54" />
            <path className="new" d="M0 4C12 12 18 18 34 18S60 24 70 22S90 26 100 28" />
          </svg>
        </div>
      </div>
    </>
  )
}

const scenes = {
  brand: ["sm-brand", Brand, "A camera viewfinder filming a product on a film set"],
  ai: ["sm-ai", AI, "A typed idea turning into a finished AI video shot"],
  influencer: ["sm-inf", Influencer, "A brand message travelling to six creators"],
  social: ["sm-soc", Social, "A weekly calendar filling up with posts"],
  podcast: ["sm-pod", Podcast, "Two podcast hosts talking in turn at their microphones"],
  content: ["sm-ugc", Content, "One video cut into wide, square and vertical versions"],
  music: ["sm-mus", Music, null],
  youtube: ["sm-yt", YouTube, "A video playing beside a thumbnail test and a viewer graph"],
}

export default function ServiceMotion({ scene }) {
  const [look, Scene, label] = scenes[scene]
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    const seen = new IntersectionObserver(([e]) => el.classList.toggle("off", !e.isIntersecting))
    seen.observe(el)
    return () => seen.disconnect()
  }, [])

  return (
    <>
      <div ref={ref} className={`sm ${look}`} {...(label ? { role: "img", "aria-label": label } : {})}>
        <Scene />
      </div>
      {["ai", "content", "youtube"].includes(scene) && (
        <p className="sm-note">The woman in the video is Ananya, our AI presenter.</p>
      )}
    </>
  )
}

const small = {
  sports: (
    <>
      <path d="M7 3h10v6a5 5 0 0 1-10 0zM12 14v4M8 21h8M9 18h6" />
      <path d="M7 5H3c0 4 1.5 6 4.5 6M17 5h4c0 4-1.5 6-4.5 6" />
      <circle className="x1 fl" cx="12" cy="8" r="1.8" />
    </>
  ),
  health: (
    <>
      <path d="M12 20S3 14.5 3 8.700A4.7 4.7 0 0 1 12 6.500a4.7 4.7 0 0 1 9 2.200C21 14.5 12 20 12 20z" />
      <path d="M6 12h3l1.5-3 3 5.5 1.5-2.500h3" />
    </>
  ),
  money: (
    <>
      <path d="M3 20h18" />
      <rect className="y1 fl" x="4" y="13" width="4" height="5" rx="1" />
      <rect className="y2 fl" x="10" y="9" width="4" height="9" rx="1" />
      <rect className="y3 fl" x="16" y="4" width="4" height="14" rx="1" />
    </>
  ),
  film: (
    <>
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <path d="M6 5v14M18 5v14M2 10h4M2 14h4M18 10h4M18 14h4" />
      <path className="x1 fl" d="M10 9l5 3-5 3z" />
    </>
  ),
  games: (
    <>
      <path d="M7 7h10a5 5 0 0 1 5 5.500c0 3-1 5.5-3 5.5-1.8 0-2.5-3-4-3H9c-1.5 0-2.2 3-4 3-2 0-3-2.5-3-5.500A5 5 0 0 1 7 7z" />
      <path d="M8 9.500v4M6 11.500h4" />
      <circle className="x1 fl" cx="15" cy="12.5" r="1.2" />
      <circle className="x2 fl" cx="18" cy="10.5" r="1.2" />
    </>
  ),
  good: (
    <>
      <circle className="x1 fl" cx="12" cy="6" r="2.6" />
      <circle className="x2 fl" cx="5" cy="9" r="2" />
      <circle className="x3 fl" cx="19" cy="9" r="2" />
      <path d="M7 20v-4a5 5 0 0 1 10 0v4M2 19v-2a3 3 0 0 1 3-3M22 19v-2a3 3 0 0 0-3-3" />
    </>
  ),
  brand: (
    <>
      <path className="rk" d="M3 9l17-4M3 9l17 0" />
      <rect x="3" y="10" width="18" height="10" rx="1.5" />
    </>
  ),
  ai: (
    <>
      <path className="x1 fl" d="M10 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" />
      <path className="x2 fl" d="M19 14l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" />
    </>
  ),
  influencer: (
    <>
      <path d="M12 12L5 5M12 12l7-6M12 12l2 8" />
      <circle className="fl" cx="12" cy="12" r="3.4" />
      <circle className="x1 fl" cx="5" cy="5" r="2.4" />
      <circle className="x2 fl" cx="19" cy="6" r="2.4" />
      <circle className="x3 fl" cx="14" cy="20" r="2.4" />
    </>
  ),
  social: (
    <>
      <rect x="3" y="4" width="18" height="17" rx="2.5" />
      <path d="M3 9h18" />
      <rect className="x1 fl" x="6" y="12" width="3" height="3" />
      <rect className="x2 fl" x="10.5" y="12" width="3" height="3" />
      <rect className="x3 fl" x="15" y="12" width="3" height="3" />
    </>
  ),
  podcast: (
    <>
      <rect className="y3" x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </>
  ),
  content: (
    <>
      <rect x="2" y="7" width="13" height="9" rx="1.5" />
      <rect className="sl" x="16" y="4" width="6" height="14" rx="1.5" />
    </>
  ),
  music: (
    <>
      <path className="y1" d="M4 8v8" />
      <path className="y2" d="M9 4v16" />
      <path className="y3" d="M14 7v10" />
      <path className="y1" d="M19 5v14" />
    </>
  ),
  youtube: (
    <>
      <rect x="2" y="5" width="20" height="14" rx="4" />
      <path className="x1 fl" d="M10 9l5 3-5 3z" />
    </>
  ),
}

export function ServiceIcon({ scene }) {
  return (
    <svg viewBox="0 0 24 24" className="sm-ic" aria-hidden="true">
      {small[scene]}
    </svg>
  )
}
