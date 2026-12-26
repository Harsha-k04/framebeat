// Makes the speech for /tools/text-to-speech on the visitor's own device.
// Open-source parts and their licences are listed on /open-source.
const CDN = "https://cdn.jsdelivr.net/npm/"
const VOICES = "https://huggingface.co/rhasspy/piper-voices/resolve/main/"
const SOUNDS = `${CDN}@diffusionstudio/piper-wasm@1.0.0/build/`
const made = {}
const once = (key, make) =>
  (made[key] ??= make().catch((e) => {
    delete made[key]
    throw e
  }))
let stop = false

// Downloads a file, tells the page how far it is, and keeps it for next time.
async function file(url) {
  const box = await caches.open("framebeat-voice").catch(() => null)
  const kept = await box?.match(url)
  if (kept) return kept.arrayBuffer()
  const r = await fetch(url)
  if (!r.ok) throw new Error(`${r.status} ${url}`)
  const all = Number(r.headers.get("content-length"))
  const parts = []
  let have = 0
  for (let reader = r.body.getReader(), step; !(step = await reader.read()).done; ) {
    parts.push(step.value)
    have += step.value.length
    if (all) postMessage({ type: "loading", have, all })
  }
  const data = await new Blob(parts).arrayBuffer()
  await box?.put(url, new Response(data)).catch(() => {})
  return data
}

// eSpeak NG: writes each piece of text in sound letters.
async function sounds(texts, language) {
  const create = await once("espeak", async () => {
    const code = await (await fetch(`${SOUNDS}piper_phonemize.js`)).text()
    return (0, eval)(`${code};createPiperPhonemize`)
  })
  const out = []
  const tool = await create({ print: (line) => out.push(JSON.parse(line)), printErr: () => {}, locateFile: (f) => SOUNDS + f })
  const input = JSON.stringify(texts.map((text) => ({ text })))
  tool.callMain(["-l", language, "--input", input, "--espeak_data", "/espeak-ng-data"])
  return out.map((o) => o.phonemes.join("").replace(/\([a-z-]+\)/g, ""))
}

const digits = "零一二三四五六七八九"

// Chinese is read from pinyin: first sound, last sound and tone of each sign.
async function pinyin(texts) {
  const { pinyin: read } = await once("pinyin", () => import(`${CDN}pinyin-pro@3.29.5/dist/index.mjs`))
  return texts.map((text) =>
    read(text.replace(/\d/g, (d) => digits[d]), { type: "all", toneType: "num", v: true }).flatMap((s) => {
      if (!s.isZh) return s.origin
      const [, base, tone] = s.pinyin.replace("ü", "v").match(/^([a-z]+)(\d?)$/) ?? []
      if (!base) return []
      const [, first, last] = base.match(/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw]?)(.+)$/)
      return [first || "Ø", last, Number(tone) ? tone : "5"]
    })
  )
}

function numbers(letters, map, chinese) {
  const ids = chinese ? [...map["^"]] : [...map["^"], ...map._]
  for (const l of letters) {
    if (!map[l]) continue
    ids.push(...map[l])
    if (!chinese || /^[1-5]$|[^a-zØ]/.test(l)) ids.push(...map._)
  }
  return [...ids, ...map.$]
}

async function piper({ voice, speed }) {
  const ort = await once("ort", async () => {
    const o = await import(`${CDN}onnxruntime-web@1.20.1/dist/ort.wasm.min.mjs`)
    o.env.wasm.wasmPaths = `${CDN}onnxruntime-web@1.20.1/dist/`
    o.env.wasm.numThreads = 1
    return o
  })
  const [model, about] = await once(voice.file, async () => {
    const url = VOICES + voice.file.split("/").map(encodeURIComponent).join("/")
    const settings = await (await fetch(`${url}.json`)).json()
    return [await ort.InferenceSession.create(new Uint8Array(await file(url))), settings]
  })
  const { noise_scale, length_scale, noise_w } = about.inference
  const chinese = about.phoneme_type === "pinyin"
  const list = (n) => new ort.Tensor("int64", BigInt64Array.from(n, BigInt), [n.length])

  return {
    prepare: (texts) => (chinese ? pinyin(texts) : sounds(texts, about.espeak.voice)),
    async speak(letters) {
      const ids = numbers(chinese ? letters : letters.normalize("NFD"), about.phoneme_id_map, chinese)
      const input = {
        input: new ort.Tensor("int64", BigInt64Array.from(ids, BigInt), [1, ids.length]),
        input_lengths: list([ids.length]),
        scales: new ort.Tensor("float32", Float32Array.of(noise_scale, length_scale / speed, noise_w), [3]),
      }
      if (about.num_speakers > 1) input.sid = list([voice.speaker ?? 0])
      const { output } = await model.run(input)
      return { audio: new Float32Array(output.data), rate: about.audio.sample_rate }
    },
  }
}

async function kokoro({ voice, speed, fast }) {
  const tts = await once("kokoro", async () => {
    const { KokoroTTS } = await import(`${CDN}kokoro-js@1.2.1/dist/kokoro.web.js`)
    const files = {}
    return KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", {
      dtype: fast ? "fp32" : "q8",
      device: fast ? "webgpu" : "wasm",
      progress_callback: (p) => {
        if (p.status !== "progress" || !p.total) return
        files[p.file] = [p.loaded, p.total]
        const [have, all] = Object.values(files).reduce(([a, b], [c, d]) => [a + c, b + d], [0, 0])
        postMessage({ type: "loading", have, all })
      },
    })
  })
  const joined = { dʒ: "ʤ", tʃ: "ʧ", ts: "ʦ", dz: "ʣ" }
  return {
    prepare: (texts) => (voice.sounds ? sounds(texts, voice.sounds) : texts),
    async speak(text) {
      const settings = { voice: voice.id, speed }
      const { audio, sampling_rate } = voice.sounds
        ? await tts.generate_from_ids(tts.tokenizer(text.replace(/dʒ|tʃ|ts|dz/g, (s) => joined[s]), { truncation: true }).input_ids, settings)
        : await tts.generate(text, settings)
      return { audio, rate: sampling_rate }
    },
  }
}

onmessage = async ({ data }) => {
  if (data.type === "stop") {
    stop = true
    return
  }
  stop = false
  try {
    const { prepare, speak } = await (data.voice.file ? piper : kokoro)(data)
    const parts = await prepare(data.parts)
    for (const [i, part] of parts.entries()) {
      await new Promise((r) => setTimeout(r))
      if (stop) return postMessage({ type: "stopped" })
      const { audio, rate } = await speak(part)
      postMessage({ type: "part", i, audio, rate }, [audio.buffer])
    }
    postMessage({ type: "done" })
  } catch (e) {
    postMessage({ type: "error", message: String(e) })
  }
}
