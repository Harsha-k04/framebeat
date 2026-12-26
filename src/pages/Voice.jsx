import { useEffect, useRef, useState } from "react"
import { track } from "../lib/track"
import { join, languages, LIMIT, pieces, subtitles, wav } from "../lib/voice"

const starts = [
  ["Reel or Short", "am_puck", 1.1, 0.1, "Stop scrolling. Your first three seconds decide everything. Here are three hooks that work for any product."],
  ["YouTube video", "af_heart", 1, 0.25, "Welcome back to the channel. Today we test five free tools for video creators, and one of them surprised me."],
  ["Story", "bm_fable", 0.9, 0.5, "The old house had been empty for years. But that night, one window was lit."],
  ["Podcast intro", "am_michael", 1, 0.3, "You are listening to the small business hour. One idea, one guest, ten minutes. Let's begin."],
  ["Advert", "af_bella", 1.05, 0.15, "Fresh coffee at your door in thirty minutes. Order before noon and the first cup is free."],
]

const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`

function save(blob, name) {
  const a = document.createElement("a")
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 30000)
}

export default function Voice() {
  const [code, setCode] = useState("en")
  const [text, setText] = useState(starts[0][4])
  const [voice, setVoice] = useState(starts[0][1])
  const [speed, setSpeed] = useState(starts[0][2])
  const [pause, setPause] = useState(starts[0][3])
  const [canFast, setCanFast] = useState(false)
  const [fast, setFast] = useState(false)
  const [state, setState] = useState({ step: "idle" })
  const [result, setResult] = useState(null)
  const worker = useRef(null)
  const list = pieces(text)
  const language = languages.find((l) => l.code === code)
  const chosen = language.voices.find((v) => v.id === voice) ?? language.voices[0]

  const choose = (to) => {
    const next = languages.find((l) => l.code === to)
    if (!next) return
    const example = (t) => !t.trim() || starts.some((s) => s[4] === t) || languages.some((l) => l.sample === t)
    setCode(to)
    setVoice(to === "en" ? starts[0][1] : next.voices[0].id)
    setSpeed(1)
    setPause(0.25)
    setText((now) => (example(now) ? next.sample ?? starts[0][4] : now))
    setResult(null)
  }
  const busy = ["loading", "speaking"].includes(state.step)

  useEffect(() => {
    // The quick mode needs a graphics chip and a big download, so phones don't get it.
    if (navigator.gpu && !/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)) {
      navigator.gpu.requestAdapter().then((a) => setCanFast(Boolean(a)), () => {})
    }
    // A link such as /tools/text-to-speech#de opens the tool in German.
    if (location.hash) choose(location.hash.slice(1))
    return () => worker.current?.terminate()
  }, [])

  useEffect(() => () => result && URL.revokeObjectURL(result.url), [result])

  const make = () => {
    const parts = []
    let rate = 24000
    let begin = 0
    if (worker.current && worker.current.fast !== fast) {
      worker.current.terminate()
      worker.current = null
    }
    const w = (worker.current ??= new Worker("/voice-worker.js", { type: "module" }))
    w.fast = fast
    setResult(null)
    setState({ step: "loading", have: 0, all: 0 })

    const fail = () => {
      w.terminate()
      worker.current = null
      setState({ step: "error" })
    }
    w.onerror = fail
    w.onmessage = ({ data }) => {
      if (data.type === "loading") setState({ step: "loading", have: data.have, all: data.all })
      if (data.type === "part") {
        begin ||= performance.now()
        parts[data.i] = data.audio
        rate = data.rate
        const each = data.i ? (performance.now() - begin) / 1000 / data.i : 0
        setState({ step: "speaking", done: data.i + 1, left: Math.ceil(each * (list.length - data.i - 1)) })
      }
      if (data.type === "stopped") setState({ step: "idle" })
      if (data.type === "error") fail()
      if (data.type === "done") {
        const { all, times } = join(parts, rate, pause)
        const blob = wav(all, rate)
        setResult({ blob, url: URL.createObjectURL(blob), seconds: all.length / rate, srt: subtitles(list, times) })
        setState({ step: "idle" })
        track("voice_made", { method: chosen.id, reading_language: code, seconds: Math.round(all.length / rate) })
      }
    }
    w.postMessage({ type: "make", parts: list, voice: chosen, speed, fast })
  }

  return (
    <>
      <div className="tool">
        <label>
          Language
          <select
            className="mt-2 w-full rounded-xl bg-neutral-800 border border-neutral-600 px-4 py-3 text-white"
            translate="no"
            value={code}
            disabled={busy}
            onChange={(e) => choose(e.target.value)}
          >
            {languages.map((l) => (
              <option key={l.code} value={l.code}>
                {l.name === l.own ? l.name : `${l.name} – ${l.own}`}
              </option>
            ))}
          </select>
        </label>

        <p className={`mt-7 text-neutral-400 ${code === "en" ? "" : "hidden"}`}>What is it for?</p>
        <div className={`mt-3 flex-wrap gap-3 ${code === "en" ? "flex" : "hidden"}`}>
          {starts.map(([name, v, s, p, sample]) => (
            <button
              key={name}
              type="button"
              className="btn dim"
              disabled={busy}
              onClick={() => {
                setVoice(v)
                setSpeed(s)
                setPause(p)
                if (!text.trim() || starts.some((x) => x[4] === text)) setText(sample)
              }}
            >
              {name}
            </button>
          ))}
        </div>

        <label className="mt-7">
          Your text in {language.name}
          <textarea rows={7} dir="auto" lang={code} maxLength={LIMIT} value={text} disabled={busy} onChange={(e) => setText(e.target.value)} placeholder="Type or paste your text" />
        </label>
        <p className="mt-2 text-sm text-neutral-500">
          {text.length} of {LIMIT} letters
        </p>

        <fieldset className="mt-6" disabled={busy}>
          <legend className="text-neutral-300">Voice</legend>
          <div className="mt-3 grid sm:grid-cols-2 gap-3">
            {language.voices.map((v) => (
              <label
                key={v.id}
                className={`!flex items-center gap-3 rounded-2xl border p-4 cursor-pointer ${
                  v.id === chosen.id ? "border-white bg-neutral-800" : "border-neutral-800 bg-neutral-900 hover:border-neutral-600"
                }`}
              >
                <input type="radio" name="voice" checked={v.id === chosen.id} onChange={() => setVoice(v.id)} />
                <span>
                  <span className="text-white" translate="no">
                    {v.name}
                  </span>
                  <span className="block text-sm text-neutral-400">
                    {v.mood ? `${v.kind}, ${v.mood}` : v.kind}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-6 grid sm:grid-cols-2 gap-6">
          <label>
            Speed: {speed.toFixed(2)}
            <input type="range" className="w-full mt-3" min="0.7" max="1.4" step="0.05" value={speed} disabled={busy} onChange={(e) => setSpeed(Number(e.target.value))} />
          </label>
          <label>
            Pause between parts: {pause.toFixed(2)} seconds
            <input type="range" className="w-full mt-3" min="0" max="1.5" step="0.05" value={pause} disabled={busy} onChange={(e) => setPause(Number(e.target.value))} />
          </label>
        </div>

        {canFast && !chosen.file && (
          <label className="mt-6 !flex items-start gap-3">
            <input type="checkbox" className="w-5 h-5 mt-0.5" checked={fast} disabled={busy} onChange={(e) => setFast(e.target.checked)} />
            <span>
              Quick mode for computers. Much faster, with a bigger first download (about 310 MB, not 90 MB)
            </span>
          </label>
        )}

        <div className="mt-7 flex flex-wrap gap-3">
          <button type="button" className="btn disabled:opacity-40" disabled={busy || !list.length} onClick={make}>
            Make the voice
          </button>
          {state.step === "speaking" && (
            <button type="button" className="btn dim" onClick={() => worker.current?.postMessage({ type: "stop" })}>
              Stop
            </button>
          )}
        </div>

        <div className="mt-6" aria-live="polite">
          {state.step === "loading" && (
            <>
              <p key={state.all ? "size" : "wait"}>
                {state.all
                  ? `Getting the voices ready: ${Math.round(state.have / 1e6)} of ${Math.round(state.all / 1e6)} MB. Only the first time.`
                  : "Getting the voices ready…"}
              </p>
              <div className="meter mt-3">
                <i style={{ width: `${state.all ? (state.have / state.all) * 100 : 4}%`, background: "#fb7147" }} />
              </div>
            </>
          )}
          {state.step === "speaking" && (
            <>
              <p key={state.done}>
                Part {state.done} of {list.length} is ready{state.left > 1 ? `, about ${clock(state.left)} left` : ""}. Please keep this page open.
              </p>
              <div className="meter mt-3">
                <i style={{ width: `${(state.done / list.length) * 100}%`, background: "#4ade80" }} />
              </div>
            </>
          )}
          {state.step === "error" && (
            <p className="text-amber-300">
              The voice could not be made on this device. Check your internet connection, or try a newer browser or a computer.
            </p>
          )}
        </div>

        {result && (
          <div className="mt-6 rounded-2xl bg-neutral-900 border border-neutral-800 p-5">
            <p className="text-white">Your voice is ready: {clock(result.seconds)}</p>
            <audio className="mt-4 w-full" controls src={result.url} />
            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" className="btn" onClick={() => save(result.blob, "framebeat-voice.wav")}>
                Download the sound (WAV)
              </button>
              <button type="button" className="btn dim" onClick={() => save(new Blob([result.srt], { type: "text/plain" }), "framebeat-voice.srt")}>
                Download the subtitles (SRT)
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="article mt-14">
        <h2>How to make a voice-over</h2>
        <ol>
          <li>Paste your text and choose what it is for. That sets a fitting voice, speed and pause</li>
          <li>Press Make the voice. The first time takes longer, because the voices are saved in your browser</li>
          <li>Listen, change the speed or pause, and download the sound</li>
          <li>Add the sound to your video in any editor. The subtitle file already has the right times</li>
        </ol>
        <h2>Make it sound natural</h2>
        <div className="table">
          <table>
            <thead>
              <tr>
                <th>Problem</th>
                <th>What to write</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>It rushes through a list</td>
                <td>Put each point on its own line. A new line makes a pause</td>
              </tr>
              <tr>
                <td>A name sounds wrong</td>
                <td>Write it as you say it: &quot;Shiv-awn&quot; for Siobhan</td>
              </tr>
              <tr>
                <td>Letters are read as a word</td>
                <td>Put full stops or spaces between them: &quot;U G C&quot;</td>
              </tr>
              <tr>
                <td>It sounds flat</td>
                <td>Use short sentences, a question, or an exclamation mark</td>
              </tr>
            </tbody>
          </table>
        </div>
        <h2>Common questions</h2>
        <h3>Is it really free, and can I use it on YouTube?</h3>
        <p>
          Yes. There is no sign up and no watermark, and you may use the sound in videos that earn money. A few voices ask for a
          credit line, see <a href="/open-source">this list</a>. YouTube does not
          pay for mass-produced videos that all look the same, so add your own idea, pictures and editing.
        </p>
        <h3>Do you save my text?</h3>
        <p>No. The voice is made on your own phone or computer. Your text and the sound are never sent to us.</p>
        <h3>Which languages work?</h3>
        <p>
          {languages.length} languages: {languages.map((l) => l.name).join(", ")}. English has the most natural voices. The
          others are simpler, so listen before you publish. Write in the alphabet of the language.
        </p>
        <h3>Which languages are missing?</h3>
        <p>
          Japanese, Korean, Turkish, Thai, Danish and Indonesian, for example. We only add voices whose owners allow use on a
          website like ours.
        </p>
        <h3>Why is it slow on my phone?</h3>
        <p>
          Your phone does all the work. Start with a short text of two or three sentences. On a computer it is much faster.
        </p>
        <h3>What is not allowed?</h3>
        <p>
          Don&apos;t use the voices to trick people, to pretend to be a real person, or for hate. When a listener could think
          it is a real person, say that the voice is made with AI.
        </p>
      </div>
    </>
  )
}
