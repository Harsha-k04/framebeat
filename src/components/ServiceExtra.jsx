import { useRef, useState } from "react"
import { Link } from "react-router-dom"
import { ToolNotice } from "../pages/Terms"
import { Samples } from "../pages/Episovo"
import LeadForm from "./LeadForm"
import { track } from "../lib/track"
import "./ServiceExtra.css"

// Texts that change get their own text as key. Then a translated page shows
// the new text too.

function Copy({ text }) {
  const [done, setDone] = useState("")
  return (
    <button
      type="button"
      className="xt-btn dim"
      key={done === text ? "done" : "copy"}
      onClick={() => navigator.clipboard?.writeText(text).then(() => setDone(text))}
    >
      {done === text ? "Copied" : "Copy"}
    </button>
  )
}

function Pick({ label, value, options, onChange }) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  )
}

/* Brand video: a shot list */
const films = {
  "Launch something new": ["Close shot of a detail, nobody knows yet what it is", "The product comes into the light", "Hands using it for the first time", "The best thing it does, shown and not told", "A face reacting to it", "Product, name and date"],
  "Win trust": ["The door opens in the morning", "The founder says one honest sentence", "Hands at work, close up", "A mistake is found and fixed", "A real customer, in their own place", "The team together, then the name"],
  "Sell this week": ["The problem, in the first two seconds", "The product solves it in one move", "The result, side by side with before", "Someone says what they like", "The offer in large letters", "What to do now, and until when"],
}

function ShotList() {
  const [goal, setGoal] = useState("Launch something new")
  const [length, setLength] = useState("30 seconds")
  const total = parseInt(length)
  const shares = [0.1, 0.17, 0.2, 0.22, 0.16, 0.15]
  const until = (n) => Math.round(total * shares.slice(0, n).reduce((a, b) => a + b, 0))
  const shots = films[goal].map((shot, i) => [`${until(i)} to ${until(i + 1)} seconds`, shot])
  return (
    <>
      <div className="xt-grid">
        <Pick label="What should the film do?" value={goal} options={Object.keys(films)} onChange={setGoal} />
        <Pick label="How long is it?" value={length} options={["15 seconds", "30 seconds", "60 seconds"]} onChange={setLength} />
      </div>
      <div className="xt-out xt-list" aria-live="polite">
        {shots.map(([time, shot]) => (
          <div className="xt-item" key={time + shot}>
            <small>{time}</small>
            {shot}
          </div>
        ))}
      </div>
      <div className="xt-out">
        <Copy text={shots.map((s) => s.join(": ")).join("\n")} />
      </div>
    </>
  )
}

/* AI video: a prompt */
function Prompt() {
  const [v, setV] = useState({ who: "a woman in a green blazer", where: "in a busy bakery", line: "" })
  const [camera, setCamera] = useState("Handheld, moves a little")
  const [light, setLight] = useState("Soft morning light")
  const line = v.line.trim()
  const text = [
    `Real video footage of ${v.who || "a person"} ${v.where || "in a room"}.`,
    `Camera: ${camera.toLowerCase()}. Light: ${light.toLowerCase()}.`,
    "Natural blinking, small head movements, realistic skin.",
    line ? `The person looks into the camera and says: ${line} Lips match the words. Nobody else speaks.` : "Nobody speaks.",
    "The face stays exactly the same. No music, no captions, no logo, no extra people.",
  ].join(" ")
  const words = line ? line.split(/\s+/).length : 0
  return (
    <>
      <div className="xt-grid">
        <label>
          Who or what do we see?
          <input type="text" value={v.who} onChange={(e) => setV({ ...v, who: e.target.value })} />
        </label>
        <label>
          Where?
          <input type="text" value={v.where} onChange={(e) => setV({ ...v, where: e.target.value })} />
        </label>
        <Pick label="Camera" value={camera} options={["Handheld, moves a little", "Slowly moves closer", "Stands still", "Flies slowly around", "Follows from behind"]} onChange={setCamera} />
        <Pick label="Light" value={light} options={["Soft morning light", "Warm evening sun", "Bright studio", "Night with neon signs", "Cloudy day"]} onChange={setLight} />
      </div>
      <label className="mt-4">
        What does the person say? (you can leave this empty)
        <input type="text" value={v.line} placeholder="Our bread is still warm. Come and try it!" onChange={(e) => setV({ ...v, line: e.target.value })} />
      </label>
      {words > 18 && <p className="mt-3">That is {words} words. Most AI clips last about 8 seconds, so stay under 18 words.</p>}
      <div className="xt-out xt-item" key={text} aria-live="polite">
        {text}
      </div>
      <div className="xt-out">
        <Copy text={text} />
      </div>
    </>
  )
}

/* Influencer marketing: compare two creators */
function Compare() {
  const empty = { price: "", views: "", acts: "", followers: "" }
  const [a, setA] = useState(empty)
  const [b, setB] = useState(empty)
  const fields = [
    ["price", "Price for one video"],
    ["followers", "Followers"],
    ["views", "Usual views of a video"],
    ["acts", "Usual likes and comments"],
  ]
  const sum = (c) => {
    const n = Object.fromEntries(Object.entries(c).map(([k, x]) => [k, Number(x) || 0]))
    return { per: n.price && n.views ? (n.price / n.views) * 1000 : 0, rate: n.views ? (n.acts / n.views) * 100 : 0, reach: n.followers ? (n.views / n.followers) * 100 : 0 }
  }
  const [x, y] = [sum(a), sum(b)]
  const show = (n, end = "") => (n ? `${n.toFixed(n < 10 ? 1 : 0)}${end}` : "–")
  const rows = [
    ["Price for 1,000 views", show(x.per), show(y.per)],
    ["People who react", show(x.rate, "%"), show(y.rate, "%")],
    ["Views compared to followers", show(x.reach, "%"), show(y.reach, "%")],
  ]
  let result = "Fill in both creators. The usual numbers are the average of their last 10 videos, without the best and the worst one."
  if (x.per && y.per) {
    const cheap = x.per < y.per ? "A" : "B"
    result = `Creator ${cheap} costs less for each view.`
    if (x.rate && y.rate) {
      const warm = x.rate > y.rate ? "A" : "B"
      result += warm === cheap ? " Their viewers also react more, so this is the better choice on numbers." : ` But the viewers of creator ${warm} react more. Choose ${cheap} to be seen, choose ${warm} to be trusted.`
    }
  }
  return (
    <>
      <div className="grid md:grid-cols-2 gap-8">
        {[["Creator A", a, setA], ["Creator B", b, setB]].map(([name, c, set]) => (
          <div key={name}>
            <h3 className="text-xl">{name}</h3>
            <div className="xt-list mt-4">
              {fields.map(([key, label]) => (
                <label key={key}>
                  {label}
                  <input type="number" min="0" inputMode="decimal" value={c[key]} placeholder="0" onChange={(e) => set({ ...c, [key]: e.target.value })} />
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="xt-out xt-list" aria-live="polite">
        {rows.map(([name, one, two]) => (
          <div className="xt-item grid grid-cols-[1fr_auto_auto] gap-6" key={name}>
            <span>{name}</span>
            <b className="min-w-14 text-right" key={`a${one}`}>{one}</b>
            <b className="min-w-14 text-right" key={`b${two}`}>{two}</b>
          </div>
        ))}
        <p className="text-lg" key={result}>
          {result}
        </p>
      </div>
    </>
  )
}

/* Social media: a month of ideas */
const shops = {
  "Food or cafe": ["Today's dish in the making", "The sound of cooking, no talking", "What is in the box?", "A guest's favourite order", "The first coffee of the day", "One recipe secret", "Leftovers: what we do with them"],
  "Clothes or beauty": ["One piece, three outfits", "Before and after", "How to wash it right", "Packing an order", "Colours that suit you", "A new piece, first look", "The mistake most people make"],
  "Service or office": ["One question clients always ask", "A day in the team", "Three signs you need help", "A myth, and what is true", "How we solved one problem", "A word people don't know, explained", "What it costs, and why"],
  "Gym or sport": ["One move, done right", "A member's small win", "A 5 minute routine", "What is in the coach's bag", "The most common mistake", "Morning group in 15 seconds", "Rest day tips"],
  "School or course": ["One thing you learn in 30 seconds", "A student shows their work", "A teacher's favourite tool", "Quiz: which answer is right?", "How a lesson starts", "Help for exam week", "A question from the class"],
}
const forms = ["Reel", "Story with a poll", "Photo", "Reel", "Pictures to swipe", "Reel", "Story"]

function Month() {
  const [shop, setShop] = useState("Food or cafe")
  const extra = ["Ask: what should we do next?", "Your best post of the month again, with a new first line"]
  const days = Array.from({ length: 30 }, (_, i) => [forms[(i + Math.floor(i / 7)) % 7], i > 27 ? extra[i - 28] : shops[shop][(i * 3) % 7]])
  return (
    <>
      <div className="xt-grid">
        <Pick label="What do you do?" value={shop} options={Object.keys(shops)} onChange={setShop} />
      </div>
      <div className="xt-out xt-cal" aria-live="polite">
        {days.map(([form, idea], i) => (
          <div className="xt-item" key={i + idea}>
            <small>
              {i + 1}. {form}
            </small>
            {idea}
          </div>
        ))}
      </div>
      <p className="xt-out">An idea that comes back every week is good: film it with a new product, person or question.</p>
      <div className="mt-4">
        <Copy text={days.map(([f, t], i) => `Day ${i + 1} (${f}): ${t}`).join("\n")} />
      </div>
    </>
  )
}

/* Podcast: questions for a guest */
const questions = ["What did you believe five years ago that you now find wrong?", "What do people always get wrong about your work?", "Tell me about a day when you wanted to stop.", "What was the best money you ever spent on your work?", "Which advice do you hear often, and ignore?", "What do you do in the first hour of your day?", "Who helped you, and never got thanked enough?", "What would you do with one free year?", "What is harder than it looks?", "What did your family say when you started?", "Which small habit changed the most for you?", "What question do you wish people asked you?", "What did your biggest mistake cost you?", "When did you last change your mind?", "What do you still find scary?", "What would you tell a 20 year old who wants your job?", "What does a normal, boring day look like?", "What are you bad at?", "Which rule in your field should disappear?", "What made you laugh last week?"]

function Questions() {
  const [n, setN] = useState(0)
  const [kept, setKept] = useState([])
  const q = questions[n]
  const next = () => setN((n + 1 + Math.floor(Math.random() * (questions.length - 1))) % questions.length)
  return (
    <>
      <p className="xt-big" key={q} aria-live="polite">
        {q}
      </p>
      <div className="xt-out xt-row">
        <button type="button" className="xt-btn" onClick={next}>
          Next question
        </button>
        <button type="button" className="xt-btn dim" disabled={kept.includes(q)} onClick={() => { setKept([...kept, q]); next() }}>
          Keep this one
        </button>
        {kept.length > 0 && <Copy text={kept.join("\n")} />}
      </div>
      {kept.length > 0 && (
        <div className="xt-out xt-list">
          <h3>Your questions</h3>
          {kept.map((k) => (
            <div className="xt-item" key={k}>
              {k}
            </div>
          ))}
        </div>
      )}
    </>
  )
}

/* UGC: first lines */
const hooks = [
  (p, x) => `I had ${x} for years. Then I tried ${p}.`,
  (p) => `Don't buy ${p} before you see this.`,
  (p, x) => `3 things nobody tells you about ${x}.`,
  (p) => `I used ${p} for 7 days. Here is what happened.`,
  (p, x) => `If you have ${x}, stop scrolling.`,
  (p) => `My friend asked why I always carry ${p}.`,
  (p, x) => `You are fixing ${x} the wrong way.`,
  (p) => `Is ${p} worth the money? Let's test it.`,
  (p, x) => `POV: it's Monday and ${x} is back.`,
  (p) => `I was sure ${p} is a joke. I was wrong.`,
  (p, x) => `The cheapest thing I tried against ${x}.`,
  (p) => `Watch what ${p} does in 10 seconds.`,
]

function Hooks() {
  const [product, setProduct] = useState("this face wash")
  const [problem, setProblem] = useState("oily skin")
  const [page, setPage] = useState(0)
  const list = [0, 1, 2, 3].map((i) => hooks[(page * 4 + i) % hooks.length](product || "this", problem || "this problem"))
  return (
    <>
      <div className="xt-grid">
        <label>
          Product
          <input type="text" value={product} onChange={(e) => setProduct(e.target.value)} />
        </label>
        <label>
          Problem it solves
          <input type="text" value={problem} onChange={(e) => setProblem(e.target.value)} />
        </label>
      </div>
      <div className="xt-out xt-list" aria-live="polite">
        {list.map((h) => (
          <div className="xt-item text-lg" key={h}>
            {h}
          </div>
        ))}
      </div>
      <div className="xt-out xt-row">
        <button type="button" className="xt-btn" onClick={() => setPage(page + 1)}>
          More first lines
        </button>
        <Copy text={list.join("\n")} />
      </div>
      <p className="mt-4">Use only lines that are true for you. Say "7 days" only if you really tested it for 7 days.</p>
    </>
  )
}

/* Music: tap the speed */
const moods = [
  [60, 84, "Calm", "stories, weddings, thank you videos"],
  [85, 104, "Relaxed", "vlogs, cooking, interviews"],
  [105, 119, "Friendly", "company films, how-to videos"],
  [120, 134, "Full of energy", "product ads, travel, fashion"],
  [135, 200, "Fast", "sport, gaming, quick cuts"],
]

function Tap() {
  const taps = useRef([])
  const [bpm, setBpm] = useState(0)
  const tap = () => {
    const now = performance.now()
    if (now - (taps.current.at(-1) ?? 0) > 2000) taps.current = []
    taps.current = [...taps.current, now].slice(-8)
    const t = taps.current
    setBpm(t.length > 2 ? Math.round(60000 / ((t.at(-1) - t[0]) / (t.length - 1))) : 0)
  }
  return (
    <>
      <div className="xt-row">
        <button type="button" className="xt-btn" style={{ padding: "1.6rem 2.2rem", fontSize: "1.2rem", touchAction: "manipulation" }} onClick={tap}>
          Tap here with the beat
        </button>
        <span className="xt-big" key={bpm} aria-live="polite">
          {bpm ? `${bpm} beats per minute` : "Tap at least 3 times"}
        </span>
      </div>
      <div className="xt-out xt-list">
        {moods.map(([from, to, mood, use]) => (
          <div className="xt-item" key={mood} style={bpm >= from && bpm <= to ? { background: "var(--a)", color: "var(--on)" } : null}>
            <b>{mood}</b>, {from} to {to}: {use}
          </div>
        ))}
      </div>
      <p className="mt-4">Cut your video on the beat. At 120 there is a beat every half second, so a 2 second shot is 4 beats.</p>
    </>
  )
}

/* YouTube: check a title */
function Title() {
  const [t, setT] = useState("My new video about cooking")
  const text = t.trim()
  const checks = [
    [text.length >= 20 && text.length <= 60, "Between 20 and 60 letters, so phones show all of it"],
    [/\d/.test(text) || /^(how|why|what|when|where|which|who|can|is|does|do)\b/i.test(text), "Has a number, or starts like a question people ask"],
    [text.length > 0 && !/^(my|new|vlog|video|episode|ep|part)\b/i.test(text), "Doesn't start with My, New or Episode"],
    [text.length > 0 && !/\b[A-Z]{4,}\b.*\b[A-Z]{4,}\b/.test(text), "Doesn't shout in capital letters"],
    [text.length > 0 && !/[!?]{2,}/.test(text), "Not more than one ! or ?"],
  ]
  const good = checks.filter(([ok]) => ok).length
  return (
    <>
      <label>
        Your title
        <input type="text" maxLength={100} value={t} onChange={(e) => setT(e.target.value)} />
      </label>
      <p className="xt-out xt-big" key={`${good}${text.length}`} aria-live="polite">
        {good} of 5, {text.length} letters
      </p>
      <div className="mt-4 xt-list">
        {checks.map(([ok, what]) => (
          <div className="xt-item" key={what} style={{ borderLeft: `4px solid ${ok ? "#4ade80" : "var(--a)"}` }}>
            <span key={String(ok)}>{ok ? "✓ " : "○ "}</span>
            {what}
          </div>
        ))}
      </div>
      <h3 className="xt-out text-xl">Before you press publish</h3>
      <div className="mt-2">
        {["The thumbnail says something the title doesn't", "The first 10 seconds show what the viewer gets", "The first two lines of the description say it in simple words", "Chapters are set for videos over 5 minutes", "An end screen leads to one fitting video", "Subtitles are checked for names and numbers"].map((x) => (
          <label className="xt-check" key={x}>
            <input type="checkbox" />
            <span>{x}</span>
          </label>
        ))}
      </div>
    </>
  )
}

const extras = {
  brand: {
    try: ["Plan your film in one minute", "Choose what it should do. You get a shot list you can film with a phone or give to a team.", ShotList],
    tips: [
      ["Film the ending first", "The last shot is what people remember. When you know it, every other shot has a job: to lead there."],
      ["One film, one thought", "If you can't say the message in one short sentence, make two films. A film that says five things says nothing."],
      ["Take each shot three ways", "Wide, middle and close. It costs two more minutes and saves the whole day when you edit."],
      ["Test it without sound", "Many people see your film on mute. If the story is still clear, it is a good film."],
    ],
    more: ["/blog/ai-video-production-vs-traditional", "AI video or a real film shoot?"],
  },
  ai: {
    try: ["Build a prompt for your AI video", "Fill in the boxes and copy the text into the AI video tool you use.", Prompt],
    tips: [
      ["Start with a picture", "Make one good still picture first and use it as the first frame. Pictures are cheaper to repeat than video."],
      ["Keep one face", "Always make new pictures from the same original photo. A copy of a copy slowly becomes another person."],
      ["One sentence for each clip", "AI clips are short. One clear sentence looks natural. Two sound rushed."],
      ["Look at the corners", "Hands, letters and corners show the mistakes first. Watch every clip three times before you use it."],
    ],
    more: ["/blog/ai-video-production-vs-traditional", "When AI is the better choice, and when it isn't"],
  },
  influencer: {
    try: ["Which creator is worth the money?", "Compare two creators before you pay. Use any currency, but the same one for both.", Compare],
    tips: [
      ["Read the comments", "Real fans ask questions and tell stories. Bought ones write \"nice\" and a row of hearts."],
      ["Look for one big jump", "If followers rise by thousands in one day and no video explains it, be careful."],
      ["Ask for a picture of the statistics", "Ask where the viewers live. 100,000 followers in another country don't help a local shop."],
      ["Give a goal, not a script", "Tell the creator what people should know and what is not allowed. Their own words work better than yours."],
    ],
    more: ["/blog/short-form-content-social-media", "What works in short videos"],
  },
  social: {
    try: ["A month of post ideas", "Choose your business and take the 30 ideas with you.", Month],
    tips: [
      ["Film on one day", "One hour with the phone gives you a week of clips. Posting every day is easy when the clips are ready."],
      ["Answer in the first hour", "Questions under a new post are your best chance to sell. Set a reminder and answer all of them."],
      ["Count saves and shares", "A like is polite. A save or a share means the post was useful. Make more of those."],
      ["Use good posts twice", "Most followers never saw your best post. Show it again after two months with a new first line."],
    ],
    more: ["/blog/instagram-reels-size-ratio", "All Instagram sizes in one table"],
  },
  podcast: {
    try: ["Questions that make a guest talk", "Take the ones you like into your next episode.", Questions],
    tips: [
      ["Record 10 seconds of silence", "Before you talk, record the empty room. It helps to remove noise later."],
      ["Be quiet after the answer", "Wait two seconds before the next question. The best sentences often come after the pause."],
      ["Start in the middle", "Open with the most surprising sentence of the talk. Say hello after that."],
      ["Send the guest a ready clip", "Guests share a finished 30 second clip much more often than a link to a full episode."],
    ],
    more: ["/blog/how-to-start-podcast-on-youtube", "How to start a podcast on YouTube for free"],
  },
  content: {
    try: ["First lines that stop the scroll", "Type in your product and the problem it solves.", Hooks],
    tips: [
      ["Film next to a window", "Stand with your face to the window, not with your back to it. It is the best free light there is."],
      ["Show it before you say it", "Hold the product up in the first second. Talk about it after that."],
      ["Leave small mistakes in", "A short laugh or a messy table feels real. Too perfect looks like an ad, and people swipe on."],
      ["Record three openings", "Film the first line in three ways and keep the rest the same. Then you can test which one works."],
    ],
    more: ["/tools/reels-size-checker", "Check the size of your video"],
  },
  music: {
    try: ["Find the speed of any song", "Play a song and tap along. You see its speed and which videos it fits.", Tap],
    tips: [
      ["Music under a voice stays low", "When someone speaks, turn the music down until you almost miss it. Then it is right."],
      ["Check the rights first", "A song that is allowed in the Instagram app is not always allowed in an ad. Read the licence before you publish."],
      ["Give your brand three notes", "A very short sound at the end of every video is remembered faster than a whole song."],
      ["Listen on a phone", "Most people hear your video from a small phone speaker. Test it there, not only with headphones."],
    ],
    more: ["/tools/script-timer", "Time your voice-over with the script timer"],
  },
  youtube: {
    try: ["Check your video title", "Type a title and see what to improve.", Title],
    tips: [
      ["Write the title first", "If no good title comes to mind, the idea is not clear yet. Find out before you film."],
      ["Look where people leave", "Open the retention graph of your last video and find the steepest fall. Fix that one thing next time."],
      ["Link one video to the next", "At the end, talk about one other video and show it. \"See you next time\" sends people away."],
      ["Old videos can wake up", "Change the title and thumbnail of a video that people watch long but rarely click."],
    ],
    more: ["/tools/youtube-monetization-checker", "Are you ready to earn? Check your channel"],
  },
}

// What the form on each service page starts with. The names are in LeadForm.jsx
const wants = { brand: "Brand video or ad", ai: "AI video", influencer: "Influencer marketing", social: "Social media", podcast: "Podcast", content: "Short videos and UGC", music: "AI music and audio", youtube: "YouTube channel" }

// The same tool on its own page, see src/lib/tools.js
export function TryIt({ scene }) {
  const [, , Try] = extras[scene].try
  return (
    <div className={`svc svc-${scene} xt-alone`}>
      <div className="xt">
        <Try />
      </div>
    </div>
  )
}

export default function ServiceExtra({ scene }) {
  const { try: [title, text, Try], tips, more } = extras[scene]
  const used = useRef(false)

  // Counts one use for each visit.
  const use = () => {
    if (used.current) return
    used.current = true
    track("tool_use", { tool: `service-${scene}` })
  }

  return (
    <>
    {(scene === "ai" || scene === "music") && <Samples place={`service-${scene}`} />}
    <section className="xt border-t border-neutral-900" onInput={use} onClick={(e) => e.target.closest(".xt-box button") && use()}>
      <h2 className="text-3xl md:text-5xl tracking-tight">{title}</h2>
      <p className="mt-4 text-lg">{text}</p>
      <div className="xt-box">
        <Try />
      </div>
      <ToolNotice />
      <h2 className="mt-16 text-3xl md:text-4xl tracking-tight">Tips from our work</h2>
      <div className="xt-tips">
        {tips.map(([q, a]) => (
          <details key={q} onToggle={(e) => e.currentTarget.open && track("tip_open", { tip: q })}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
      <p className="mt-8">
        More on this:{" "}
        <Link className="more" to={more[0]}>
          {more[1]}
        </Link>
      </p>
    </section>
    <section id="start" className="xt lead-start border-t border-neutral-900">
      <h2 className="text-3xl md:text-5xl tracking-tight">Tell us what you need</h2>
      <p className="mt-4 text-lg">It costs nothing to ask. We read your message and answer by email.</p>
      <div className="xt-box">
        <LeadForm service={wants[scene]} />
      </div>
    </section>
    </>
  )
}
