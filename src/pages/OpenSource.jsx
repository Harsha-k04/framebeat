import SEO from "../components/SEO"
import "./blog.css"

const parts = [
  ["Voice model", "Kokoro-82M by hexgrad", "https://huggingface.co/hexgrad/Kokoro-82M", "Apache 2.0", "https://www.apache.org/licenses/LICENSE-2.0"],
  ["Voice library", "kokoro-js by hexgrad and Xenova", "https://github.com/hexgrad/kokoro", "Apache 2.0", "https://www.apache.org/licenses/LICENSE-2.0"],
  ["Runs models in the browser", "Transformers.js by Hugging Face", "https://github.com/huggingface/transformers.js", "Apache 2.0", "https://www.apache.org/licenses/LICENSE-2.0"],
  ["Runs models in the browser", "ONNX Runtime by Microsoft", "https://github.com/microsoft/onnxruntime", "MIT", "https://github.com/microsoft/onnxruntime/blob/main/LICENSE"],
  ["Turns text into sounds", "eSpeak NG", "https://github.com/espeak-ng/espeak-ng", "GPL 3.0", "https://www.gnu.org/licenses/gpl-3.0.html"],
]

export default function OpenSource() {
  return (
    <>
      <SEO title="Open-source software | Framebeat Labs" description="Open-source software used by the free tools on framebeatlabs.com." path="/open-source" noindex />
      <div className="max-w-3xl mx-auto px-6 pt-32 pb-24">
        <h1 className="text-4xl md:text-5xl">Open-source software</h1>
        <div className="article mt-10">
          <p>Framebeat Voice, our text to speech tool, uses these open-source parts. Thank you to the people who make them.</p>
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
        </div>
      </div>
    </>
  )
}
