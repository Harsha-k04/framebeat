import { useEffect, useRef, useState } from "react"
import PhotoFinder from "../components/PhotoFinder"
import { track } from "../lib/track"
import { cover, openPhoto } from "../lib/video"
import { save } from "../lib/voice"

const shapes = {
  portrait: ["Instagram post (4:5)", 1080, 1350],
  square: ["Square post (1:1)", 1080, 1080],
  story: ["Story or Reel cover (9:16)", 1080, 1920],
  thumb: ["YouTube thumbnail (16:9)", 1280, 720],
  link: ["Facebook, LinkedIn or blog picture", 1200, 630],
}
const colours = [
  ["Night", "#1e1b4b", "#7c3aed"],
  ["Fire", "#7f1d1d", "#f97316"],
  ["Sea", "#083344", "#0ea5e9"],
  ["Forest", "#052e16", "#22a35a"],
  ["Sunset", "#831843", "#fb923c"],
  ["Gold", "#451a03", "#d99a1c"],
  ["Black", "#0a0a0a", "#2a2a2a"],
  ["Paper", "#f5efe2", "#e6d9bd"],
]
const fonts = {
  clean: ["Clean", "800", "Inter, system-ui, sans-serif"],
  book: ["Book", "700", "Georgia, 'Times New Roman', serif"],
  loud: ["Loud", "400", "Impact, 'Anton', 'Arial Narrow Bold', sans-serif"],
}
const box = "mt-2 w-full rounded-xl bg-neutral-800 border border-neutral-600 px-4 py-3 text-white"

function wrap(pen, text, most) {
  const lines = []
  for (const row of text.split("\n")) {
    let now = ""
    // A language without spaces is cut between signs.
    const space = /\s/.test(row.trim()) || row.length < 12 ? " " : ""
    for (const w of space ? row.split(/\s+/) : [...row]) {
      const next = now ? now + space + w : w
      if (now && pen.measureText(next).width > most) {
        lines.push(now)
        now = w
      } else now = next
    }
    lines.push(now)
  }
  return lines
}

function paint(canvas, d) {
  const [, width, height] = shapes[d.shape]
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width
    canvas.height = height
  }
  const pen = canvas.getContext("2d")
  pen.imageSmoothingQuality = "high"
  const [, from, to] = colours[d.colour]
  const wash = pen.createLinearGradient(0, 0, width, height)
  wash.addColorStop(0, from)
  wash.addColorStop(1, to)
  pen.fillStyle = wash
  pen.fillRect(0, 0, width, height)
  if (d.photo) {
    cover(pen, d.photo.image, width, height, 1, false)
    pen.fillStyle = `rgba(0,0,0,${d.shade})`
    pen.fillRect(0, 0, width, height)
  }
  const [, weight, family] = fonts[d.font]
  const edge = Math.min(width, height) * 0.08
  const most = width - edge * 2
  let size = Math.min(width, height) * 0.12 * d.size
  let blocks
  // Big text shrinks until it fits.
  for (;;) {
    const small = size * 0.42
    pen.font = `${weight} ${size}px ${family}`
    const title = d.title.trim() ? wrap(pen, d.title.trim(), most) : []
    const wide = Math.max(0, ...title.map((l) => pen.measureText(l).width))
    pen.font = `500 ${small}px Inter, system-ui, sans-serif`
    const line = d.line.trim() ? wrap(pen, d.line.trim(), most) : []
    const tall = title.length * size * 1.16 + (line.length ? size * 0.35 + line.length * small * 1.4 : 0)
    blocks = { title, line, small, tall }
    if ((tall <= height - edge * 2 && wide <= most) || size < 24) break
    size *= 0.93
  }
  const { title, line, small, tall } = blocks
  let y = { top: edge, middle: (height - tall) / 2, bottom: height - edge - tall }[d.place]
  const x = d.side === "center" ? width / 2 : edge
  pen.textAlign = d.side
  pen.textBaseline = "middle"
  pen.fillStyle = d.ink
  pen.shadowColor = d.photo && d.ink !== "#111111" ? "rgba(0,0,0,.55)" : "transparent"
  pen.shadowBlur = size * 0.18
  pen.font = `${weight} ${size}px ${family}`
  for (const l of title) {
    pen.fillText(l, x, y + size * 0.58)
    y += size * 1.16
  }
  pen.font = `500 ${small}px Inter, system-ui, sans-serif`
  y += size * 0.35
  for (const l of line) {
    pen.fillText(l, x, y + small * 0.7)
    y += small * 1.4
  }
  pen.shadowColor = "transparent"
}

export default function ImageCreator() {
  const [d, setD] = useState({
    shape: "portrait",
    colour: 0,
    photo: null,
    shade: 0.35,
    title: "Three ideas for a better morning",
    line: "Save this for later",
    font: "clean",
    size: 1,
    place: "middle",
    side: "center",
    ink: "#ffffff",
  })
  const [finding, setFinding] = useState(false)
  const [note, setNote] = useState("")
  const view = useRef(null)
  const set = (more) => setD((x) => ({ ...x, ...more }))

  useEffect(() => {
    paint(view.current, d)
    // The web font can arrive after the first drawing.
    document.fonts?.load("800 40px Inter").then(() => view.current && paint(view.current, d), () => {})
  }, [d])

  const use = async (file) => {
    try {
      const photo = await openPhoto(file)
      set({ photo })
      setNote("")
    } catch {
      setNote("This file could not be opened. Please use a JPG, PNG or WebP photo.")
    }
  }
  const download = (type, name) =>
    view.current.toBlob(
      (blob) => {
        save(blob, name)
        track("image_made", { method: d.shape })
      },
      type,
      0.92
    )
  const pick = (label, key, options) => (
    <label>
      {label}
      <select className={box} value={d[key]} onChange={(e) => set({ [key]: e.target.value })}>
        {options.map(([v, name]) => (
          <option key={v} value={v}>
            {name}
          </option>
        ))}
      </select>
    </label>
  )

  return (
    <>
      <div className="tool">
        <div className="grid md:grid-cols-[1fr_minmax(0,22rem)] gap-8">
          <div className="grid gap-6 content-start order-2 md:order-1">
            {pick("Shape", "shape", Object.entries(shapes).map(([k, [name, w, h]]) => [k, `${name}, ${w} × ${h}`]))}

            <div>
              <p className="text-neutral-300">Background</p>
              <div className="mt-3 flex flex-wrap gap-3">
                <button type="button" className="btn" onClick={() => setFinding(true)}>
                  Find a free photo
                </button>
                <label className="btn dim !text-white !text-base">
                  <input
                    type="file"
                    className="pic"
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files[0]) use(e.target.files[0])
                      e.target.value = ""
                    }}
                  />
                  Use my photo
                </label>
              </div>
              <p className={`mt-3 text-amber-300 ${note ? "" : "hidden"}`} role="status" key={note}>
                {note}
              </p>
              {finding && <PhotoFinder pick={use} close={() => setFinding(false)} />}
              <div className="mt-4 flex flex-wrap gap-3">
                {colours.map(([name, from, to], i) => (
                  <button
                    key={name}
                    type="button"
                    aria-label={`${name} background`}
                    aria-pressed={!d.photo && d.colour === i}
                    className={`w-11 h-11 rounded-full border-2 ${!d.photo && d.colour === i ? "border-white" : "border-neutral-700"}`}
                    style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}
                    onClick={() => set({ colour: i, photo: null, ink: name === "Paper" ? "#111111" : d.ink === "#111111" ? "#ffffff" : d.ink })}
                  />
                ))}
              </div>
            </div>

            {d.photo && (
              <label>
                Make the photo darker: {Math.round(d.shade * 100)}%
                <input type="range" className="w-full mt-3" min="0" max="0.8" step="0.05" value={d.shade} onChange={(e) => set({ shade: Number(e.target.value) })} />
              </label>
            )}
            <label>
              Big text
              <textarea rows={2} dir="auto" maxLength={160} value={d.title} onChange={(e) => set({ title: e.target.value })} />
            </label>
            <label>
              Small text
              <textarea rows={2} dir="auto" maxLength={240} value={d.line} onChange={(e) => set({ line: e.target.value })} />
            </label>
            <div className="grid sm:grid-cols-2 gap-5">
              {pick("Letters", "font", Object.entries(fonts).map(([k, [name]]) => [k, name]))}
              {pick("Text colour", "ink", [
                ["#ffffff", "White"],
                ["#111111", "Black"],
                ["#ffe14d", "Yellow"],
              ])}
              {pick("Place", "place", [
                ["top", "Top"],
                ["middle", "Middle"],
                ["bottom", "Bottom"],
              ])}
              {pick("Side", "side", [
                ["center", "Centre"],
                ["left", "Left"],
              ])}
            </div>
            <label>
              Text size: {Math.round(d.size * 100)}%
              <input type="range" className="w-full mt-3" min="0.5" max="1.8" step="0.05" value={d.size} onChange={(e) => set({ size: Number(e.target.value) })} />
            </label>
          </div>

          <div className="order-1 md:order-2">
            <div className="md:sticky md:top-28">
              <canvas ref={view} className="max-w-full max-h-[60vh] mx-auto rounded-xl border border-neutral-700" role="img" aria-label={`Your picture: ${d.title}`} />
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button type="button" className="btn" onClick={() => download("image/jpeg", "framebeat-image.jpg")}>
                  Download JPG
                </button>
                <button type="button" className="btn dim" onClick={() => download("image/png", "framebeat-image.png")}>
                  Download PNG
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="article mt-14">
        <h2>How to make a picture for your post</h2>
        <ol>
          <li>Choose where you will post it. That sets the right size</li>
          <li>Search for a free photo, use your own, or choose a colour</li>
          <li>Write one short line. Make the photo darker if the text is hard to read</li>
          <li>Download it as JPG for social media, or as PNG for the sharpest text</li>
        </ol>
        <h2>Three rules for text people read</h2>
        <ul>
          <li>Use six words or fewer on a thumbnail. It is often smaller than a stamp on a phone</li>
          <li>Keep faces and text apart, so neither hides the other</li>
          <li>
            Look at it small before you post. Our <a href="/tools/thumbnail-preview">thumbnail tester</a> shows the real size
          </li>
        </ul>
        <h2>Common questions</h2>
        <h3>Can I use the pictures for my business?</h3>
        <p>
          The photos in the search are marked as public domain, so they can be used for business without paying. A photo can still show a
          person, a brand or a building with its own rights. Check the photo before you use it in an advert.
        </p>
        <h3>Is this an AI image generator?</h3>
        <p>No. It uses real photos and your own text. So there are no strange hands or wrong letters, and no daily credits.</p>
        <h3>Do you save my picture?</h3>
        <p>No. The picture is made on your device. Only the words of a photo search are sent, to the free photo library Wikimedia Commons.</p>
        <h3>How do I turn it into a video?</h3>
        <p>
          Download two or three pictures and add them to our <a href="/tools/photo-to-video-maker">photo to video maker</a>.
        </p>
      </div>
    </>
  )
}
