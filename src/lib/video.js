// Makes a video from photos, text, a voice and music, on the visitor's device.
export const FPS = 30
export const FADE = 0.5
const LEAD = 0.35
const GAP = 0.25

export const shapes = {
  tall: { name: "Reel, Short or TikTok (9:16)", width: 1080, height: 1920, letters: 26, low: 0.72 },
  wide: { name: "YouTube (16:9)", width: 1920, height: 1080, letters: 44, low: 0.88 },
  square: { name: "Square post (1:1)", width: 1080, height: 1080, letters: 30, low: 0.86 },
}

// Opens a photo and keeps it at a size that phones can handle.
export async function openPhoto(file) {
  const full = await createImageBitmap(file)
  const scale = Math.min(1, 2200 / Math.max(full.width, full.height))
  const image = sheet(full.width * scale, full.height * scale)
  image.getContext("2d").drawImage(full, 0, 0, image.width, image.height)
  full.close()
  // A tiny copy looks blurred when it is drawn big.
  const tiny = sheet(24, Math.max(1, (24 * image.height) / image.width))
  tiny.getContext("2d").drawImage(image, 0, 0, tiny.width, tiny.height)
  const soft = sheet(240, (240 * image.height) / image.width)
  const pen = soft.getContext("2d")
  pen.imageSmoothingQuality = "high"
  pen.drawImage(tiny, 0, 0, soft.width, soft.height)
  return { image, soft }
}

// A plain background for a scene without a photo.
export function plainPhoto(i) {
  const [from, to] = [["#1e1b4b", "#7c3aed"], ["#083344", "#0ea5e9"], ["#831843", "#fb923c"], ["#052e16", "#22a35a"]][i % 4]
  const image = sheet(1080, 1080)
  const pen = image.getContext("2d")
  const wash = pen.createLinearGradient(0, 0, 1080, 1080)
  wash.addColorStop(0, from)
  wash.addColorStop(1, to)
  pen.fillStyle = wash
  pen.fillRect(0, 0, 1080, 1080)
  return new Promise((done) => image.toBlob(done, "image/jpeg", 0.9))
}

function sheet(width, height) {
  const c = document.createElement("canvas")
  c.width = Math.round(width)
  c.height = Math.max(1, Math.round(height))
  return c
}

// When each photo starts and ends, and where each spoken part goes.
// counts: how many spoken parts each photo has. lengths: seconds of each part.
export function plan(counts, lengths, quiet) {
  let at = 0
  let part = 0
  const starts = []
  const scenes = counts.map((n) => {
    const start = at
    if (!n) at += quiet
    else {
      at += LEAD
      for (let i = 0; i < n; i++) {
        starts.push(at)
        at += lengths[part++] + GAP
      }
      at += LEAD
    }
    at = Math.max(at, start + 1.5)
    return { start, end: at }
  })
  return { scenes, starts, seconds: at }
}

export function cover(pen, image, width, height, zoom, whole) {
  const fit = whole ? Math.min : Math.max
  const scale = fit(width / image.width, height / image.height) * zoom
  const w = image.width * scale
  const h = image.height * scale
  pen.drawImage(image, (width - w) / 2, (height - h) / 2, w, h)
}

function photo(pen, shape, scene, i, part, look) {
  const { width, height } = shape
  const zoom = look.move ? 1 + 0.1 * (i % 2 ? 1 - part : part) : 1
  if (look.whole) {
    cover(pen, scene.soft, width, height, 1.15, false)
    pen.fillStyle = "rgba(0,0,0,.35)"
    pen.fillRect(0, 0, width, height)
    cover(pen, scene.image, width, height, 0.94 + (zoom - 1) * 0.6, true)
  } else cover(pen, scene.image, width, height, zoom, false)
}

export function caption(pen, shape, text, style) {
  if (!text || style === "none") return
  const { width, height } = shape
  const size = Math.round(Math.min(width, height) * (style === "bold" ? 0.068 : 0.052))
  pen.font = `${style === "bold" ? 800 : 600} ${size}px Inter, system-ui, sans-serif`
  pen.textAlign = "center"
  pen.textBaseline = "middle"
  pen.direction = /[\u0590-\u08ff]/.test(text) ? "rtl" : "ltr"
  const space = /\s/.test(text) ? " " : ""
  const lines = []
  for (const w of space ? text.split(/\s+/) : [...text]) {
    const last = lines.at(-1)
    if (last && pen.measureText(last + space + w).width <= width * 0.8) lines[lines.length - 1] = last + space + w
    else lines.push(w)
  }
  const step = size * 1.35
  const bottom = height * shape.low
  const top = bottom - step * lines.length
  if (style === "box") {
    const wide = Math.max(...lines.map((l) => pen.measureText(l).width)) + size * 1.4
    pen.fillStyle = "rgba(0,0,0,.72)"
    pen.beginPath()
    pen.roundRect((width - wide) / 2, top - size * 0.35, wide, step * lines.length + size * 0.7, size * 0.45)
    pen.fill()
  }
  lines.forEach((l, i) => {
    const y = top + step * (i + 0.5)
    if (style === "bold") {
      pen.lineJoin = "round"
      pen.lineWidth = size * 0.24
      pen.strokeStyle = "#000"
      pen.strokeText(l, width / 2, y)
    }
    pen.fillStyle = "#fff"
    pen.fillText(l, width / 2, y)
  })
}

// Draws the picture at one moment.
export function draw(pen, shape, photos, times, cues, look, t) {
  const now = Math.max(0, times.findLastIndex((s) => s.start <= t))
  const show = (i) => {
    const { start, end } = times[i]
    photo(pen, shape, photos[i], i, Math.min(1, (t - start) / (end - start + FADE)), look)
  }
  pen.fillStyle = "#000"
  pen.fillRect(0, 0, shape.width, shape.height)
  const into = (t - times[now].start) / FADE
  if (now && into < 1) {
    show(now - 1)
    pen.globalAlpha = into
    show(now)
    pen.globalAlpha = 1
  } else show(now)
  caption(pen, shape, cues.find((c) => c.from <= t && t < c.to)?.text, look.words)
}

// Voice and music in one stereo sound.
async function sound(voice, rate, music, volume, seconds) {
  const room = new OfflineAudioContext(2, Math.ceil(seconds * 48000), 48000)
  if (voice?.length) {
    const said = room.createBuffer(1, voice.length, rate)
    said.copyToChannel(voice, 0)
    const from = room.createBufferSource()
    from.buffer = said
    from.connect(room.destination)
    from.start()
  }
  if (music) {
    const song = await room.decodeAudioData(await music.arrayBuffer())
    const from = room.createBufferSource()
    const level = room.createGain()
    from.buffer = song
    from.loop = true
    level.gain.setValueAtTime(volume, 0)
    level.gain.setValueAtTime(volume, Math.max(0, seconds - 1.5))
    level.gain.linearRampToValueAtTime(0, seconds)
    from.connect(level).connect(room.destination)
    from.start()
  }
  return room.startRendering()
}

export async function makeVideo({ shape, photos, times, cues, look, voice, rate, music, volume, seconds, progress, stopped }) {
  const kit = await import("mediabunny")
  const { width, height } = shape
  // H.264 with AAC plays everywhere. The other kinds are for browsers without it.
  const codec = await kit.getFirstEncodableVideoCodec(["avc", "vp9", "vp8", "av1"], { width, height })
  if (!codec) throw new Error("no video")
  if (!(await kit.canEncodeAudio("aac", { numberOfChannels: 2, sampleRate: 48000 }))) {
    const { registerAacEncoder } = await import("@mediabunny/aac-encoder")
    registerAacEncoder()
  }
  const canvas = sheet(width, height)
  const pen = canvas.getContext("2d", { alpha: false })
  pen.imageSmoothingQuality = "high"
  const output = new kit.Output({ format: new kit.Mp4OutputFormat({ fastStart: "in-memory" }), target: new kit.BufferTarget() })
  const film = new kit.CanvasSource(canvas, { codec, bitrate: kit.QUALITY_HIGH, keyFrameInterval: 2 })
  const track = new kit.AudioBufferSource({ codec: "aac", bitrate: 160000 })
  output.addVideoTrack(film, { frameRate: FPS })
  output.addAudioTrack(track)
  const mix = await sound(voice, rate, music, volume, seconds)
  await output.start()
  const heard = track.add(mix).then(() => track.close())
  heard.catch(() => {})
  const frames = Math.round(seconds * FPS)
  for (let f = 0; f < frames; f++) {
    if (stopped()) {
      await output.cancel()
      return null
    }
    draw(pen, shape, photos, times, cues, look, f / FPS)
    await film.add(f / FPS, 1 / FPS)
    if (f % 15 === 0) {
      progress(f / frames)
      await new Promise((r) => setTimeout(r))
    }
  }
  film.close()
  await heard
  await output.finalize()
  return new Blob([output.target.buffer], { type: "video/mp4" })
}
