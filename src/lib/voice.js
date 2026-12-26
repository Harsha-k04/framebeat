export const voices = [
  { id: "af_heart", name: "Grace", kind: "Woman, American", mood: "warm and clear" },
  { id: "af_bella", name: "Ruby", kind: "Woman, American", mood: "lively" },
  { id: "af_sarah", name: "Clara", kind: "Woman, American", mood: "calm" },
  { id: "af_nicole", name: "Mila", kind: "Woman, American", mood: "soft, like a whisper" },
  { id: "bf_emma", name: "Edith", kind: "Woman, British", mood: "friendly" },
  { id: "am_michael", name: "Mason", kind: "Man, American", mood: "steady" },
  { id: "am_fenrir", name: "Dylan", kind: "Man, American", mood: "strong" },
  { id: "am_puck", name: "Theo", kind: "Man, American", mood: "young and quick" },
  { id: "bm_george", name: "Arthur", kind: "Man, British", mood: "serious" },
  { id: "bm_fable", name: "Oscar", kind: "Man, British", mood: "storyteller" },
]

export const LIMIT = 5000

// Cuts the text into pieces of one or more sentences. A line break starts a new piece.
export function pieces(text, max = 260) {
  const list = []
  for (const line of text.split(/\n+/)) {
    let now = ""
    const add = (s) => {
      if (now && (now + s).length > max) {
        list.push(now.trim())
        now = ""
      }
      now += s
    }
    for (const s of line.match(/.*?(?:[.!?…]+["'”’)]*(?=\s)|$)\s*/g)) {
      if (s.length <= max) add(s)
      else for (const word of s.match(/\S+\s*/g)) add(word)
    }
    if (now.trim()) list.push(now.trim())
  }
  return list.filter((p) => /[\p{L}\p{N}]/u.test(p))
}

// Puts the pieces together, with a pause between them.
export function join(parts, rate, pause) {
  const gap = Math.round(pause * rate)
  const all = new Float32Array(parts.reduce((n, p) => n + p.length + gap, 0))
  const times = []
  let at = 0
  for (const p of parts) {
    all.set(p, at)
    times.push([at / rate, (at + p.length) / rate])
    at += p.length + gap
  }
  return { all, times }
}

export function wav(samples, rate) {
  const view = new DataView(new ArrayBuffer(44 + samples.length * 2))
  const word = (at, s) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)))
  word(0, "RIFF")
  view.setUint32(4, 36 + samples.length * 2, true)
  word(8, "WAVEfmt ")
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, rate, true)
  view.setUint32(28, rate * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  word(36, "data")
  view.setUint32(40, samples.length * 2, true)
  samples.forEach((s, i) => view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s)) * 32767, true))
  return new Blob([view], { type: "audio/wav" })
}

const stamp = (s) => {
  const ms = Math.round(s * 1000)
  const two = (n) => String(n).padStart(2, "0")
  return `${two(Math.floor(ms / 3600000))}:${two(Math.floor(ms / 60000) % 60)}:${two(Math.floor(ms / 1000) % 60)},${String(ms % 1000).padStart(3, "0")}`
}

// Subtitles: short lines, timed by their length inside each piece.
export function subtitles(list, times, max = 42) {
  const rows = []
  list.forEach((text, i) => {
    const lines = []
    for (const w of text.split(/\s+/)) {
      const last = lines.at(-1)
      if (last && `${last} ${w}`.length <= max && !/[.!?…]["'”’)]*$/.test(last)) lines[lines.length - 1] = `${last} ${w}`
      else lines.push(w)
    }
    const total = lines.reduce((n, l) => n + l.length, 0)
    let [at] = times[i]
    for (const l of lines) {
      const end = at + ((times[i][1] - times[i][0]) * l.length) / total
      rows.push(`${rows.length + 1}\n${stamp(at)} --> ${stamp(end)}\n${l}\n`)
      at = end
    }
  })
  return rows.join("\n")
}
