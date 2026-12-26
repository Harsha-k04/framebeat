import { useState } from "react"
import { chart, finish } from "../lib/darts"

const spell = (d) => (d === "Bull" ? "bullseye" : d === "25" ? "outer bull" : d[0] === "T" ? `treble ${d.slice(1)}` : d[0] === "D" ? `double ${d.slice(1)}` : `single ${d}`)

export default function Darts() {
  const [left, setLeft] = useState("121")
  const [darts, setDarts] = useState(3)
  const n = Number(left)
  const good = Number.isInteger(n) && n >= 2 && n <= 501
  const way = good && n <= 170 ? finish(n, darts) : null

  return (
    <>
      <div className="tool">
        <label>
          Points left
          <input type="number" min="2" max="501" inputMode="numeric" value={left} onChange={(e) => setLeft(e.target.value)} />
        </label>
        <div className="mt-5 flex flex-wrap gap-3">
          {[3, 2, 1].map((d) => (
            <button key={d} type="button" aria-pressed={d === darts} className={d === darts ? "btn" : "btn dim"} onClick={() => setDarts(d)}>
              {d} {d === 1 ? "dart" : "darts"} in hand
            </button>
          ))}
        </div>
        <div className="mt-8 rounded-2xl bg-neutral-900 border border-neutral-800 p-6" aria-live="polite">
          {way ? (
            <div key={`${n}-${darts}`}>
              <p className="text-3xl md:text-4xl text-white" translate="no">
                {way.join("  ·  ")}
              </p>
              <p className="mt-3 text-neutral-400">{way.map(spell).join(", then ")}</p>
            </div>
          ) : (
            <p key={`${good}-${darts}`}>
              {good
                ? `No finish with ${darts} ${darts === 1 ? "dart" : "darts"} from here. Score as much as you can and leave an even number, best 40 or 32.`
                : "Type a whole number from 2 to 501."}
            </p>
          )}
        </div>
        <p className="mt-6 text-sm text-neutral-500">
          For games that end on a double or the bullseye, as in 501 on TV. There is often more than one good way. This one
          prefers treble 20 and the doubles most players like.
        </p>
      </div>

      <div className="article mt-14">
        <h2>Darts checkout chart</h2>
        <p>T means treble, D means double, a plain number is a single, and 25 is the outer bull.</p>
        <div className="table" style={{ maxHeight: "36rem", overflowY: "auto" }}>
          <table translate="no">
            <thead>
              <tr>
                <th>Left</th>
                <th>Finish</th>
              </tr>
            </thead>
            <tbody>
              {chart.map(([score, names]) => (
                <tr key={score}>
                  <td>{score}</td>
                  <td>{names ? names.join(" · ") : "No finish with three darts"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
