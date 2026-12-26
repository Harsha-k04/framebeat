import SEO from "../components/SEO"
import "./blog.css"

const parts = [
  ["Voice model", "Kokoro-82M by hexgrad", "https://huggingface.co/hexgrad/Kokoro-82M", "Apache 2.0", "https://www.apache.org/licenses/LICENSE-2.0"],
  ["Voice library", "kokoro-js by hexgrad and Xenova", "https://github.com/hexgrad/kokoro", "Apache 2.0", "https://www.apache.org/licenses/LICENSE-2.0"],
  ["Runs models in the browser", "Transformers.js by Hugging Face", "https://github.com/huggingface/transformers.js", "Apache 2.0", "https://www.apache.org/licenses/LICENSE-2.0"],
  ["Runs models in the browser", "ONNX Runtime by Microsoft", "https://github.com/microsoft/onnxruntime", "MIT", "https://github.com/microsoft/onnxruntime/blob/main/LICENSE"],
  ["Voices for other languages", "Piper by Rhasspy and the Open Home Foundation", "https://huggingface.co/rhasspy/piper-voices", "MIT, voices: see below", "https://github.com/rhasspy/piper/blob/master/LICENSE.md"],
  ["Runs the voices in the browser", "piper-wasm by Diffusion Studio", "https://github.com/diffusion-studio/piper-wasm", "MIT", "https://github.com/diffusion-studio/piper-wasm"],
  ["Reads Chinese signs", "pinyin-pro", "https://github.com/zh-lx/pinyin-pro", "MIT", "https://github.com/zh-lx/pinyin-pro/blob/main/LICENSE"],
  ["Writes the video file", "Mediabunny by Vanilagy", "https://github.com/Vanilagy/mediabunny", "MPL 2.0", "https://www.mozilla.org/MPL/2.0/"],
  ["Writes the sound in some browsers", "AAC encoder of FFmpeg, in Mediabunny", "https://github.com/Vanilagy/mediabunny/tree/main/packages/aac-encoder", "LGPL 2.1", "https://www.gnu.org/licenses/old-licenses/lgpl-2.1.html"],
  ["Finds public domain photos", "Openverse by WordPress", "https://openverse.org", "Terms", "https://docs.openverse.org/terms_of_service.html"],
  ["Turns text into sounds", "eSpeak NG", "https://github.com/espeak-ng/espeak-ng", "GPL 3.0", "https://www.gnu.org/licenses/gpl-3.0.html"],
]

// Recordings behind the voices that ask for credit
const BY = "CC BY 4.0"
const SA = "CC BY-SA 4.0"
const credits = [
  ["Afrikaans", "Google and North-West University", "https://openslr.org/32/", SA],
  ["Arabic", "ClArTTS", "https://www.clartts.com/", BY],
  ["Basque", "itzune: Maider and Antton", "https://huggingface.co/datasets/itzune/maider-dataset", BY],
  ["Bengali", "Google", "https://openslr.org/37/", SA],
  ["Catalan", "UPC Festcat", "https://collectivat.cat/asr#upc-festcat-tts-corpora", "CC BY-SA 3.0 ES"],
  ["Estonian", "Speech corpus of Estonian news sentences", "https://metashare.ut.ee/", "CC BY"],
  ["French (woman)", "SIWIS, University of Edinburgh", "https://datashare.ed.ac.uk/handle/10283/2353", BY],
  ["Gujarati", "Google", "https://openslr.org/78/", SA],
  ["Icelandic", "Talrómur", "http://hdl.handle.net/20.500.12537/104", BY],
  ["Kannada", "Google", "https://openslr.org/79/", SA],
  ["Kazakh", "ISSAI KazakhTTS", "https://github.com/IS2AI/Kazakh_TTS", BY],
  ["Malayalam", "Google", "https://openslr.org/63/", SA],
  ["Marathi", "Google", "https://openslr.org/64/", SA],
  ["Nepali", "Google", "https://openslr.org/43/", SA],
  ["Russian (woman)", "SOVA Natasha", "http://dataset.sova.ai/SOVA-TTS/natasha", BY],
  ["Sinhala", "Google", "https://openslr.org/30/", SA],
  ["Slovenian", "ARTUR", "https://huggingface.co/datasets/ppisljar/artur_studio_tts/", BY],
  ["Spanish, Spain (woman)", "Sharvard, University of Edinburgh", "https://datashare.ed.ac.uk/handle/10283/574", "CC BY 3.0"],
  ["Tamil", "Google", "https://openslr.org/65/", SA],
  ["Telugu", "Google", "https://openslr.org/66/", SA],
  ["Ukrainian", "OpenTTS Lada", "https://huggingface.co/datasets/speech-uk/opentts-lada", "Apache 2.0"],
  ["Vietnamese", "VAIS-1000", "https://ieee-dataport.org/documents/vais-1000-vietnamese-speech-synthesis-corpus", BY],
  ["Welsh", "Bangor University", "https://huggingface.co/datasets/techiaith/bu-tts-cy-en", "CC BY"],
  ["First training of many voices", "Hi-Fi TTS, reader Cori Samuel", "https://openslr.org/109/", BY],
]

export default function OpenSource() {
  return (
    <>
      <SEO title="Open-source software | Framebeat Labs" description="Open-source software used by the free tools on framebeatlabs.com." path="/open-source" noindex />
      <div className="max-w-3xl mx-auto px-6 pt-32 pb-24">
        <h1 className="text-4xl md:text-5xl">Open-source software</h1>
        <div className="article mt-10">
          <p>Our voice, video and image tools use these open-source parts. Thank you to the people who make them.</p>
          <div className="table">
            <table>
              <thead>
                <tr>
                  <th>What it does</th>
                  <th>Name</th>
                  <th>Licence</th>
                </tr>
              </thead>
              <tbody>
                {parts.map(([what, name, url, licence, text]) => (
                  <tr key={name}>
                    <td>{what}</td>
                    <td>
                      <a href={url}>{name}</a>
                    </td>
                    <td>
                      <a href={text}>{licence}</a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h2>Voices that ask for credit</h2>
          <p>
            When you publish a sound made with one of these languages, please add a line such as: Voice made with recordings by
            (name), (licence). The other voices don&apos;t ask for it.
          </p>
          <div className="table">
            <table>
              <thead>
                <tr>
                  <th>Language</th>
                  <th>Recordings by</th>
                  <th>Licence</th>
                </tr>
              </thead>
              <tbody>
                {credits.map(([language, name, url, licence]) => (
                  <tr key={language}>
                    <td>{language}</td>
                    <td>
                      <a href={url}>{name}</a>
                    </td>
                    <td>{licence}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  )
}
