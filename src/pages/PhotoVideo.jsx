import { useEffect, useRef, useState } from "react"
import { track } from "../lib/track"
import { draw, makeVideo, openPhoto, plan, shapes } from "../lib/video"
import { clock, cues, join, languages, pieces, save, subtitles } from "../lib/voice"

const MOST = 20
const LETTERS = 600
const box = "mt-2 w-full rounded-xl bg-neutral-800 border border-neutral-600 px-4 py-3 text-white"

function Choice({ label, value, set, options, busy }) {
  return (
    <label>
      {label}
      <select className={box} value={value} disabled={busy} onChange={(e) => set(e.target.value)}>
        {options.map(([v, name]) => (
          <option key={v} value={v}>
            {name}
          </option>
        ))}
      </select>
    </label>
  )
}

export default function PhotoVideo() {
  const [photos, setPhotos] = useState([])
  const [open, setOpen] = useState(0)
  const [kind, setKind] = useState("tall")
  const [fit, setFit] = useState("fill")
  const [words, setWords] = useState("box")
  const [move, setMove] = useState(true)
  const [code, setCode] = useState("en")
  const [voice, setVoice] = useState("af_heart")
  const [quiet, setQuiet] = useState(3)
  const [music, setMusic] = useState(null)
  const [volume, setVolume] = useState(0.15)
  const [state, setState] = useState({ step: "idle" })
  const [note, setNote] = useState("")
  const [result, setResult] = useState(null)
  const view = useRef(null)
  const worker = useRef(null)
  const spoken = useRef({})
  const stop = useRef(false)

  const shape = shapes[kind]
  const language = languages.find((l) => l.code === code)
  const chosen = language.voices.find((v) => v.id === voice)
  const parts = photos.map((p) => pieces(p.text, 200))
  const list = parts.flat()
  const busy = !["idle", "error"].includes(state.step)
  const look = { whole: fit === "whole", words, move }
  const now = photos[Math.min(open, photos.length - 1)]

  useEffect(
    () => () => {
      stop.current = true
      worker.current?.terminate()
    },
    []
  )
  useEffect(() => () => result && URL.revokeObjectURL(result.url), [result])

  // The still picture shows the chosen photo as it will look in the video.
  useEffect(() => {
    if (!now || !view.current) return
    const first = cues(pieces(now.text, 200).slice(0, 1), [[0, 9]], shape.letters)[0]
    const line = first && [{ from: 0, to: 9, text: first.text }]
    const pen = view.current.getContext("2d")
    draw(pen, shape, [now], [{ start: 0, end: 9 }], line ?? [], { whole: fit === "whole", words, move: false }, 0)
  }, [now, shape, fit, words])

  const add = async (files) => {
    const room = MOST - photos.length
    const all = [...files]
    const fresh = []
    let missed = 0
    for (const file of all.slice(0, room)) {
      try {
        fresh.push({ ...(await openPhoto(file)), id: crypto.randomUUID(), url: URL.createObjectURL(file), name: file.name, text: "" })
      } catch {
        missed++
      }
    }
    setPhotos((p) => [...p, ...fresh])
    setNote(
      missed
        ? `${missed} file${missed > 1 ? "s" : ""} could not be opened. Please use JPG, PNG or WebP photos.`
        : all.length > room
          ? `You can use up to ${MOST} photos.`
          : ""
    )
  }
  const change = (id, text) => setPhotos((p) => p.map((x) => (x.id === id ? { ...x, text } : x)))
  const swap = (i, j) =>
    setPhotos((p) => {
      const next = [...p]
      ;[next[i], next[j]] = [next[j], next[i]]
      return next
    })
  const remove = (photo) => {
    URL.revokeObjectURL(photo.url)
    setPhotos((p) => p.filter((x) => x.id !== photo.id))
  }

  const speak = () =>
    new Promise((resolve, reject) => {
      const key = JSON.stringify([chosen.id, list])
      if (spoken.current.key === key) return resolve(spoken.current)
      const made = []
      let rate = 24000
      const w = (worker.current ??= new Worker("/voice-worker.js", { type: "module" }))
      w.onerror = reject
      w.onmessage = ({ data }) => {
        if (data.type === "loading") setState({ step: "loading", have: data.have, all: data.all })
        if (data.type === "part") {
          made[data.i] = data.audio
          rate = data.rate
          setState({ step: "speaking", done: data.i + 1 })
        }
        if (data.type === "stopped") resolve(null)
        if (data.type === "error") reject(new Error("voice"))
        if (data.type === "done") resolve((spoken.current = { key, rate, ...join(made, rate, 0) }))
      }
      w.postMessage({ type: "make", parts: list, voice: chosen, speed: 1, fast: false })
    })

  const make = async () => {
    stop.current = false
    setResult(null)
    setState({ step: "loading", have: 0, all: 0 })
    let voiced = false
    try {
      const talk = voice !== "none" && list.length > 0
      const said = talk ? await speak() : null
      if (stop.current || (talk && !said)) return setState({ step: "idle" })
      voiced = true
      // Without a voice, each part stays long enough to read.
      const lengths = list.map((t, i) => (said ? said.times[i][1] - said.times[i][0] : Math.max(1.8, t.length / 14)))
      const { scenes, starts, seconds } = plan(parts.map((p) => p.length), lengths, quiet)
      const times = starts.map((s, i) => [s, s + lengths[i]])
      let full = null
      if (said) {
        full = new Float32Array(Math.ceil(seconds * said.rate))
        said.times.forEach(([a, b], i) => {
          full.set(said.all.subarray(Math.round(a * said.rate), Math.round(b * said.rate)), Math.round(starts[i] * said.rate))
        })
      }
      setState({ step: "drawing", part: 0 })
      const blob = await makeVideo({
        shape,
        photos,
        times: scenes,
        cues: cues(list, times, shape.letters),
        look,
        voice: full,
        rate: said?.rate,
        music,
        volume,
        seconds,
        progress: (part) => setState({ step: "drawing", part }),
        stopped: () => stop.current,
      })
      setState({ step: "idle" })
      if (!blob) return
      setResult({ blob, url: URL.createObjectURL(blob), seconds, srt: list.length ? subtitles(list, times) : "" })
      track("video_made", { method: kind, reading_language: said ? code : "none", seconds: Math.round(seconds) })
    } catch (e) {
      console.error(e)
      worker.current?.terminate()
      worker.current = null
      setState({ step: "error", what: voiced ? "video" : "voice" })
    }
  }

  const done =
    state.step === "loading"
      ? state.all
        ? state.have / state.all
        : 0.04
      : state.step === "speaking"
        ? state.done / list.length
        : (state.part ?? 0)

  return (
    <>
      <div className="tool">
        <h2 className="text-2xl">1. Add your photos</h2>
        <label
          className="mt-4 !flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-neutral-600 px-5 py-9 text-center cursor-pointer hover:border-white focus-within:border-white"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault()
            if (!busy) add(e.dataTransfer.files)
          }}
        >
          <input
            type="file"
            className="pic"
            accept="image/*"
            multiple
            disabled={busy}
            onChange={(e) => {
              add(e.target.files)
              e.target.value = ""
            }}
          />
          <span className="text-lg text-white">Choose photos</span>
          <span className="mt-1 text-sm text-neutral-400">or drop them here. Up to {MOST}. They stay on your device.</span>
        </label>
        <p className={`mt-3 text-amber-300 ${note ? "" : "hidden"}`} role="status" key={note}>
          {note}
        </p>

        {photos.length > 0 && (
          <>
            <h2 className="mt-10 text-2xl">2. Write a line for each photo</h2>
            <p className="mt-2 text-neutral-400">The voice says it, and it shows as a caption. Leave it empty for a photo without words.</p>
            <ol className="mt-5 grid gap-4">
              {photos.map((p, i) => (
                <li key={p.id} className={`rounded-2xl border p-3 flex gap-4 ${p === now ? "border-neutral-400" : "border-neutral-800"}`}>
                  <button type="button" className="shrink-0" onClick={() => setOpen(i)} aria-label={`Show photo ${i + 1} in the preview`}>
                    <img src={p.url} alt="" className="w-20 h-28 sm:w-28 sm:h-28 object-cover rounded-xl" />
                  </button>
                  <div className="min-w-0 grow">
                    <label>
                      <span className="sr-only">Text for photo {i + 1}</span>
                      <textarea
                        rows={3}
                        dir="auto"
                        lang={code}
                        maxLength={LETTERS}
                        value={p.text}
                        disabled={busy}
                        placeholder={i ? "What should be said here?" : "Start with your strongest line"}
                        onFocus={() => setOpen(i)}
                        onChange={(e) => change(p.id, e.target.value)}
                      />
                    </label>
                    <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                      <button type="button" className="py-2 underline disabled:opacity-30" disabled={busy || !i} onClick={() => swap(i, i - 1)}>
                        Move up
                      </button>
                      <button
                        type="button"
                        className="py-2 underline disabled:opacity-30"
                        disabled={busy || i === photos.length - 1}
                        onClick={() => swap(i, i + 1)}
                      >
                        Move down
                      </button>
                      <button type="button" className="py-2 underline disabled:opacity-30" disabled={busy} onClick={() => remove(p)}>
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ol>

            <h2 className="mt-10 text-2xl">3. Choose the look and the voice</h2>
            <div className="mt-5 grid md:grid-cols-[1fr_minmax(0,15rem)] gap-8">
              <div className="grid gap-5 content-start">
                <Choice label="Shape" value={kind} set={setKind} busy={busy} options={Object.entries(shapes).map(([k, s]) => [k, s.name])} />
                <Choice
                  label="Photos"
                  value={fit}
                  set={setFit}
                  busy={busy}
                  options={[
                    ["fill", "Fill the screen"],
                    ["whole", "Show the whole photo on a blurred background"],
                  ]}
                />
                <Choice
                  label="Captions"
                  value={words}
                  set={setWords}
                  busy={busy}
                  options={[
                    ["box", "In a dark box"],
                    ["bold", "Big and bold"],
                    ["none", "No captions"],
                  ]}
                />
                <label>
                  Language
                  <select
                    className={box}
                    translate="no"
                    value={code}
                    disabled={busy}
                    onChange={(e) => {
                      setCode(e.target.value)
                      if (voice !== "none") setVoice(languages.find((l) => l.code === e.target.value).voices[0].id)
                    }}
                  >
                    {languages.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.name === l.own ? l.name : `${l.name} – ${l.own}`}
                      </option>
                    ))}
                  </select>
                </label>
                <Choice
                  label="Voice"
                  value={voice}
                  set={setVoice}
                  busy={busy}
                  options={[...language.voices.map((v) => [v.id, v.mood ? `${v.name}: ${v.kind}, ${v.mood}` : v.name]), ["none", "No voice"]]}
                />
                <label>
                  Photos without words stay for {quiet} seconds
                  <input type="range" className="w-full mt-3" min="2" max="8" step="0.5" value={quiet} disabled={busy} onChange={(e) => setQuiet(Number(e.target.value))} />
                </label>
                <label className="!flex items-center gap-3">
                  <input type="checkbox" className="w-5 h-5" checked={move} disabled={busy} onChange={(e) => setMove(e.target.checked)} />
                  Slow zoom on the photos
                </label>
                <label>
                  Music, if you want it (your own file)
                  <input type="file" accept="audio/*" className="mt-2 block w-full text-sm" disabled={busy} onChange={(e) => setMusic(e.target.files[0] ?? null)} />
                </label>
                {music && (
                  <label>
                    Music loudness: {Math.round(volume * 100)}%
                    <input type="range" className="w-full mt-3" min="0.05" max="1" step="0.05" value={volume} disabled={busy} onChange={(e) => setVolume(Number(e.target.value))} />
                  </label>
                )}
              </div>
              <div>
                <p className="text-sm text-neutral-400">Preview</p>
                <canvas
                  ref={view}
                  width={shape.width}
                  height={shape.height}
                  className="mt-2 w-full max-w-60 rounded-xl border border-neutral-700"
                  role="img"
                  aria-label="Preview of the chosen photo with its caption"
                />
              </div>
            </div>
          </>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" className="btn disabled:opacity-40" disabled={busy || !photos.length} onClick={make}>
            Make the video
          </button>
          {busy && (
            <button
              type="button"
              className="btn dim"
              onClick={() => {
                stop.current = true
                if (state.step === "drawing") return
                // Also ends a download that is still running.
                worker.current?.terminate()
                worker.current = null
                setState({ step: "idle" })
              }}
            >
              Stop
            </button>
          )}
        </div>

        <div className="mt-6" aria-live="polite">
          {busy && (
            <>
              <p key={state.step + (state.all ? 1 : 0)}>
                {state.step === "loading" &&
                  (state.all
                    ? `Getting the voice ready: ${Math.round(state.have / 1e6)} of ${Math.round(state.all / 1e6)} MB. Only the first time.`
                    : "Getting ready…")}
                {state.step === "speaking" && `Step 1 of 2: making the voice, part ${state.done} of ${list.length}`}
                {state.step === "drawing" && `Step 2 of 2: making the video, ${Math.round(state.part * 100)}%`}
              </p>
              <div className="meter mt-3">
                <i style={{ width: `${done * 100}%`, background: "#8b9cff" }} />
              </div>
              <p className="mt-3 text-sm text-neutral-400">Please keep this page open.</p>
            </>
          )}
          {state.step === "error" && (
            <p className="text-amber-300">
              {state.what === "voice"
                ? "The voice could not be made on this device. Check your internet connection, or choose No voice."
                : "The video could not be made. If you added music, try an MP3 file. If not, use a newer Chrome, Edge or Safari, or a computer."}
            </p>
          )}
        </div>

        {result && (
          <div className="mt-6 rounded-2xl bg-neutral-900 border border-neutral-800 p-5">
            <p className="text-white">
              Your video is ready: {clock(result.seconds)}, {(result.blob.size / 1e6).toFixed(1)} MB
            </p>
            <video className="mt-4 w-full max-h-[70vh] rounded-xl bg-black" controls playsInline src={result.url} />
            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" className="btn" onClick={() => save(result.blob, "framebeat-video.mp4")}>
                Download the video (MP4)
              </button>
              {result.srt && (
                <button type="button" className="btn dim" onClick={() => save(new Blob([result.srt], { type: "text/plain" }), "framebeat-video.srt")}>
                  Download the subtitles (SRT)
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="article mt-14">
        <h2>How to make a video from photos</h2>
        <ol>
          <li>Choose your photos and put them in the right order</li>
          <li>Write one or two short sentences for each photo</li>
          <li>Choose the shape, the captions and a voice. Add your own music if you like</li>
          <li>Press Make the video, watch it, and download the MP4</li>
        </ol>
        <h2>Which shape should I choose?</h2>
        <div className="table">
          <table>
            <thead>
              <tr>
                <th>Where you post</th>
                <th>Shape</th>
                <th>Size</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Reels, Shorts, TikTok, Stories</td>
                <td>9:16</td>
                <td>1080 × 1920</td>
              </tr>
              <tr>
                <td>YouTube, websites, TV</td>
                <td>16:9</td>
                <td>1920 × 1080</td>
              </tr>
              <tr>
                <td>Posts on Instagram, Facebook, LinkedIn</td>
                <td>1:1</td>
                <td>1080 × 1080</td>
              </tr>
            </tbody>
          </table>
        </div>
        <h2>Common questions</h2>
        <h3>Is it free, and is there a watermark?</h3>
        <p>It is free, with no sign up and no watermark.</p>
        <h3>Are my photos uploaded?</h3>
        <p>No. The video is made on your own phone or computer. Your photos, text and music are never sent to us.</p>
        <h3>How long does it take?</h3>
        <p>
          The first time, the voice is downloaded once, about 60 to 90 MB. After that a short video often takes less than a minute on a
          computer. A phone is slower, so start with three or four photos.
        </p>
        <h3>Which music can I use?</h3>
        <p>
          Only music you made or are allowed to use. Songs from the charts can get your video muted or blocked. You can also leave the
          music out and add a sound inside Instagram or TikTok.
        </p>
        <h3>Do I have to say that the voice is AI?</h3>
        <p>
          If it could be mistaken for a real person, yes. Many apps have an AI label for this. Some voices also ask for a credit line,
          see <a href="/open-source">this list</a>.
        </p>
      </div>
    </>
  )
}
