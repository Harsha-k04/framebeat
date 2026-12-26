// Makes the speech for /tools/text-to-speech on the visitor's own device.
// Open-source parts and their licences are listed on /open-source.
let ready
let stop = false

const load = (fast) =>
  (ready ??= (async () => {
    const { KokoroTTS } = await import("https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/dist/kokoro.web.js")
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
  })())

onmessage = async ({ data }) => {
  if (data.type === "stop") {
    stop = true
    return
  }
  stop = false
  try {
    const tts = await load(data.fast)
    for (const [i, text] of data.parts.entries()) {
      await new Promise((r) => setTimeout(r))
      if (stop) return postMessage({ type: "stopped" })
      const { audio, sampling_rate } = await tts.generate(text, { voice: data.voice, speed: data.speed })
      postMessage({ type: "part", i, audio, rate: sampling_rate }, [audio.buffer])
    }
    postMessage({ type: "done" })
  } catch (e) {
    ready = undefined
    postMessage({ type: "error", message: String(e) })
  }
}
