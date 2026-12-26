import { useState } from "react"

const money = (n) => (Number.isFinite(n) ? Math.round(n).toLocaleString("en-US") : "0")
const val = (x) => Math.max(0, Number(x) || 0)
const clock = (s) => {
  const t = Math.round(s)
  const h = Math.floor(t / 3600)
  const m = String(Math.floor(t / 60) % 60).padStart(h ? 2 : 1, "0")
  return `${h ? `${h}:` : ""}${m}:${String(t % 60).padStart(2, "0")}`
}

function Fields({ list, v, set }) {
  return (
    <div className="grid sm:grid-cols-2 gap-5">
      {list.map(([key, label]) => (
        <label key={key}>
          {label}
          <input type="number" min="0" step="any" inputMode="decimal" value={v[key]} onChange={(e) => set({ ...v, [key]: e.target.value })} />
        </label>
      ))}
    </div>
  )
}

function Results({ rows }) {
  return (
    <div className="mt-8 grid sm:grid-cols-3 gap-4" aria-live="polite">
      {rows.map(([name, value]) => (
        <div key={name} className="rounded-2xl bg-neutral-900 border border-neutral-800 p-5">
          <p className="text-neutral-400">{name}</p>
          <p className="mt-2 text-2xl text-white break-words" key={value}>
            {value}
          </p>
        </div>
      ))}
    </div>
  )
}

export function Compound() {
  const [v, set] = useState({ start: "1000", monthly: "100", rate: "6", years: "10" })
  const years = Math.min(60, Math.round(val(v.years)))
  const r = val(v.rate) / 100 / 12
  const rows = []
  let total = val(v.start)
  for (let y = 1; y <= years; y++) {
    for (let m = 0; m < 12; m++) total = total * (1 + r) + val(v.monthly)
    rows.push([y, val(v.start) + val(v.monthly) * 12 * y, total])
  }
  const [, paid, end] = rows.at(-1) ?? [0, val(v.start), val(v.start)]

  return (
    <div className="tool">
      <Fields
        v={v}
        set={set}
        list={[
          ["start", "Money at the start"],
          ["monthly", "Added every month"],
          ["rate", "Interest per year, in %"],
          ["years", "Years (up to 60)"],
        ]}
      />
      <Results
        rows={[
          ["At the end", money(end)],
          ["You put in", money(paid)],
          ["Interest earned", money(end - paid)],
        ]}
      />
      {rows.length > 0 && (
        <div className="article mt-8">
          <div className="table" style={{ maxHeight: "24rem" }}>
            <table>
              <thead>
                <tr>
                  <th>Year</th>
                  <th>You put in</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([y, a, b]) => (
                  <tr key={y}>
                    <td>{y}</td>
                    <td>{money(a)}</td>
                    <td>{money(b)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <p className="mt-6 text-sm text-neutral-500">
        Works in any currency. Interest is added every month and stays the same here. Real interest rates change, investments
        can lose value, and tax and inflation are not included.
      </p>
    </div>
  )
}

export function Loan() {
  const [v, set] = useState({ amount: "20000", rate: "9", years: "5", extra: "0" })
  const months = Math.round(val(v.years) * 12)
  const r = val(v.rate) / 100 / 12
  const pay = !months ? 0 : r ? (val(v.amount) * r) / (1 - (1 + r) ** -months) : val(v.amount) / months
  const extra = val(v.extra)
  let left = val(v.amount)
  let count = 0
  let interest = 0
  while (left > 0.005 && pay > 0 && count < 1200) {
    const i = left * r
    interest += i
    left = left + i - pay - extra
    count++
  }
  const normal = pay * months - val(v.amount)

  return (
    <div className="tool">
      <Fields
        v={v}
        set={set}
        list={[
          ["amount", "Loan amount"],
          ["rate", "Interest per year, in %"],
          ["years", "Years"],
          ["extra", "Extra payment every month"],
        ]}
      />
      <Results
        rows={[
          ["Payment each month (EMI)", (Math.round(pay * 100) / 100).toLocaleString("en-US")],
          ["Total interest", money(normal)],
          ["You pay back", money(normal + val(v.amount))],
        ]}
      />
      {extra > 0 && count > 0 && (
        <p className="mt-6" key={count}>
          With the extra payment you finish in {count} months instead of {months}, and pay about {money(Math.max(0, normal - interest))}{" "}
          less interest.
        </p>
      )}
      <p className="mt-6 text-sm text-neutral-500">
        Works in any currency, for a loan with a fixed rate and equal monthly payments. Fees and insurance are not included.
        Ask your lender whether extra payments cost a fee.
      </p>
    </div>
  )
}

// 18.4 overs means 18 overs and 4 balls
const overs = (x) => {
  const [o, b = "0"] = String(x || "0").split(".")
  const balls = Number(b[0])
  return balls > 5 ? NaN : Number(o) + balls / 6
}

export function RunRate() {
  const empty = { runs: "", overs: "", out: false, conceded: "", bowled: "", allOut: false }
  const [quota, setQuota] = useState(20)
  const [games, setGames] = useState([{ runs: "180", overs: "20", out: false, conceded: "150", bowled: "18.3", allOut: true }])
  const put = (i, change) => setGames(games.map((g, k) => (k === i ? { ...g, ...change } : g)))
  const sum = games.reduce(
    (s, g) => ({
      runs: s.runs + val(g.runs),
      faced: s.faced + (g.out ? quota : overs(g.overs)),
      conceded: s.conceded + val(g.conceded),
      bowled: s.bowled + (g.allOut ? quota : overs(g.bowled)),
    }),
    { runs: 0, faced: 0, conceded: 0, bowled: 0 }
  )
  const wrong = Number.isNaN(sum.faced) || Number.isNaN(sum.bowled)
  const scored = sum.faced ? sum.runs / sum.faced : 0
  const given = sum.bowled ? sum.conceded / sum.bowled : 0
  const nrr = scored - given

  return (
    <div className="tool">
      <div className="flex flex-wrap gap-3 items-center">
        {[20, 50, 10].map((q) => (
          <button key={q} type="button" aria-pressed={q === quota} className={q === quota ? "btn" : "btn dim"} onClick={() => setQuota(q)}>
            {q} overs
          </button>
        ))}
      </div>
      {games.map((g, i) => (
        <fieldset key={i} className="mt-6 rounded-2xl bg-neutral-900 border border-neutral-800 p-5">
          <legend className="px-2 text-white">Match {i + 1}</legend>
          <div className="grid sm:grid-cols-2 gap-5">
            {[
              ["runs", "Runs your team scored"],
              ["overs", "Overs your team faced"],
              ["conceded", "Runs the other team scored"],
              ["bowled", "Overs the other team faced"],
            ].map(([key, label]) => (
              <label key={key}>
                {label}
                <input type="text" inputMode="decimal" value={g[key]} onChange={(e) => put(i, { [key]: e.target.value.replace(",", ".") })} />
              </label>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-x-8 gap-y-3">
            {[
              ["out", "Your team was all out"],
              ["allOut", "The other team was all out"],
            ].map(([key, label]) => (
              <label key={key} className="!flex items-center gap-3">
                <input type="checkbox" className="w-5 h-5" checked={g[key]} onChange={(e) => put(i, { [key]: e.target.checked })} />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" className="btn dim" onClick={() => setGames([...games, empty])}>
          Add a match
        </button>
        {games.length > 1 && (
          <button type="button" className="btn dim" onClick={() => setGames(games.slice(0, -1))}>
            Remove the last match
          </button>
        )}
      </div>
      {wrong ? (
        <p className="mt-8 text-amber-300">An over has 6 balls. After 18.5 comes 19, so 18.6 is not possible.</p>
      ) : (
        <Results
          rows={[
            ["Net run rate", `${nrr >= 0 ? "+" : "−"}${Math.abs(nrr).toFixed(3)}`],
            ["Runs scored per over", scored.toFixed(3)],
            ["Runs given per over", given.toFixed(3)],
          ]}
        />
      )}
      <p className="mt-6 text-sm text-neutral-500">
        Write 18 overs and 3 balls as 18.3. A team that is all out counts as facing all its overs, as in the{" "}
        <a className="underline" href="https://www.icc-cricket.com/news/mens-odi-match-clause-16-the-result" target="_blank" rel="noopener noreferrer">
          ICC rules
        </a>
        . Leave out matches without a result. For matches shortened by rain, special rules apply.
      </p>
    </div>
  )
}

// Circle method: one team stays, the others move round.
export function schedule(names, twice) {
  const t = names.length % 2 ? [...names, null] : [...names]
  const rounds = []
  for (let r = 0; r < t.length - 1; r++) {
    const pairs = []
    for (let i = 0; i < t.length / 2; i++) {
      const [a, b] = [t[i], t[t.length - 1 - i]]
      pairs.push((i ? i % 2 : r % 2) ? [b, a] : [a, b])
    }
    rounds.push(pairs)
    t.splice(1, 0, t.pop())
  }
  return twice ? [...rounds, ...rounds.map((p) => p.map(([a, b]) => [b, a]))] : rounds
}

export function Fixtures() {
  const [text, setText] = useState("Lions\nTigers\nEagles\nSharks\nWolves")
  const [twice, setTwice] = useState(false)
  const [copied, setCopied] = useState(false)
  const names = [...new Set(text.split("\n").map((n) => n.trim()).filter(Boolean))].slice(0, 40)
  const rounds = names.length > 1 ? schedule(names, twice) : []
  const lines = rounds.map((pairs, i) => {
    const rest = pairs.find((p) => p.includes(null))?.find(Boolean)
    return [`Round ${i + 1}`, ...pairs.filter((p) => !p.includes(null)).map(([a, b]) => `${a} vs ${b}`), ...(rest ? [`Rest: ${rest}`] : [])]
  })
  const matches = rounds.flat().filter((p) => !p.includes(null)).length

  return (
    <div className="tool">
      <label>
        Teams or players, one on each line (2 to 40)
        <textarea rows={7} value={text} onChange={(e) => setText(e.target.value)} />
      </label>
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" className={twice ? "btn dim" : "btn"} aria-pressed={!twice} onClick={() => setTwice(false)}>
          Play once
        </button>
        <button type="button" className={twice ? "btn" : "btn dim"} aria-pressed={twice} onClick={() => setTwice(true)}>
          Home and away
        </button>
        <button
          type="button"
          className="btn dim"
          onClick={() => navigator.clipboard?.writeText(lines.map((l) => l.join("\n")).join("\n\n")).then(() => setCopied(true))}
        >
          {copied ? "Copied" : "Copy the list"}
        </button>
      </div>
      <p className="mt-7 text-white" aria-live="polite" key={`${names.length}-${matches}`}>
        {names.length} teams, {rounds.length} rounds, {matches} matches
      </p>
      <div className="mt-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-4" translate="no">
        {lines.map(([name, ...list]) => (
          <div key={name} className="rounded-2xl bg-neutral-900 border border-neutral-800 p-5">
            <h3 className="text-lg">{name}</h3>
            <ul className="mt-3 space-y-1 text-neutral-300 break-words">
              {list.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}

const races = [
  ["1 km", 1],
  ["1 mile", 1.609344],
  ["5 km", 5],
  ["10 km", 10],
  ["Half marathon", 21.0975],
  ["Marathon", 42.195],
]

export function Pace() {
  const [v, set] = useState({ km: "5", h: "0", m: "30", s: "0" })
  const [mile, setMile] = useState(false)
  const km = val(v.km) * (mile ? 1.609344 : 1)
  const secs = val(v.h) * 3600 + val(v.m) * 60 + val(v.s)
  const pace = km ? secs / km : 0

  return (
    <div className="tool">
      <div className="mb-5 flex gap-3">
        <button type="button" className={mile ? "btn dim" : "btn"} aria-pressed={!mile} onClick={() => setMile(false)}>
          Kilometres
        </button>
        <button type="button" className={mile ? "btn" : "btn dim"} aria-pressed={mile} onClick={() => setMile(true)}>
          Miles
        </button>
      </div>
      <Fields
        v={v}
        set={set}
        list={[
          ["km", mile ? "Distance in miles" : "Distance in kilometres"],
          ["h", "Hours"],
          ["m", "Minutes"],
          ["s", "Seconds"],
        ]}
      />
      <Results
        rows={[
          ["Pace per km", clock(pace)],
          ["Pace per mile", clock(pace * 1.609344)],
          ["Speed", `${secs ? ((km / secs) * 3600).toFixed(1) : 0} km/h`],
        ]}
      />
      <div className="article mt-8">
        <div className="table">
          <table>
            <thead>
              <tr>
                <th>At this pace</th>
                <th>Your time</th>
              </tr>
            </thead>
            <tbody>
              {races.map(([name, d]) => (
                <tr key={name}>
                  <td>{name}</td>
                  <td>{clock(pace * d)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <p className="mt-6 text-sm text-neutral-500">
        The table keeps the same pace for every distance. Most people run longer distances a little slower.
      </p>
    </div>
  )
}
