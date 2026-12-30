import SEO from "../components/SEO"
import { SITE } from "../lib/company"
import "./episovo.css"

const HOME = "https://episovo.com"
// The address shows Episovo's statistics that a visitor came from here.
const to = (path, place) => `${HOME}${path}?utm_source=framebeatlabs&utm_medium=website&utm_campaign=${place}`

// Videos from our own channels. [address, title, length in seconds, kind]
const songs = [
  ["ujsz2rbpyb2y", "Where the Wind Still Sings", 318, "Japanese folk style"],
  ["pfdckah3j3cu", "Hold Me in Paris", 257, "French style love song"],
  ["jwtgr5wr7ekr", "When the Mountains Breathe", 288, "Japanese folk style"],
  ["4m49aqwipadv", "Silk Road Bass", 262, "Futuristic dance music"],
  ["ixvafkjkddmq", "You're My Dilulu", 182, "Friendship song"],
  ["xa9vtrxgm4s8", "Lanterns on the Water", 238, "Japanese folk style"],
]
const stories = [
  ["shax4szc7fwi", "അവസാന ഗ്ലാസ് ചായ", 382, "The last glass of tea"],
  ["a85tnkn36yah", "മുറി നമ്പർ 7", 602, "Room number 7"],
  ["puufwsesptda", "13-ാം നില", 518, "The 13th floor"],
]

const time = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`

export function Mark({ size = 40 }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
      <rect x="4" y="6" width="19" height="52" rx="4" fill="#1668dc" />
      <rect x="29" y="6" width="31" height="23" rx="4" fill="#1668dc" />
      <rect x="29" y="35" width="31" height="23" rx="4" fill="#7cc8f8" />
    </svg>
  )
}

function Video({ video: [id, title, seconds, kind], place, lang, eager }) {
  return (
    <a className="ep-video" href={to(`/watch/${id}`, place)} target="_blank" rel="noopener">
      <span className="ep-frame">
        <img src={`${HOME}/media/thumb/${id}`} alt="" width="1280" height="720" loading={eager ? "eager" : "lazy"} />
        <span className="ep-play" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
            <path d="M8 5v14l11-7z" />
          </svg>
        </span>
        <span className="ep-time">{time(seconds)}</span>
      </span>
      <span className="ep-title" lang={lang}>
        {title}
      </span>
      <span className="ep-kind">{kind}</span>
    </a>
  )
}

// Real examples on the service pages for AI video and AI music.
export function Samples({ place }) {
  return (
    <section className="ep ep-strip px-6 md:px-20 py-20" aria-label="Examples of our work">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl md:text-5xl">Watch what we made with AI</h2>
        <p className="ep-dim mt-4 max-w-2xl">Music videos from our own channel. They play free on Episovo, our video platform.</p>
        <div className="mt-10 grid sm:grid-cols-3 gap-6">
          {[songs[0], songs[3], songs[2]].map((v) => (
            <Video key={v[0]} video={v} place={place} />
          ))}
        </div>
      </div>
    </section>
  )
}

// A short version for the home page.
export function EpisovoStrip() {
  return (
    <section className="ep ep-strip px-6 md:px-20 py-24" aria-label="Episovo">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Mark />
            <h2 className="mt-5 text-4xl md:text-5xl">Watch free on Episovo, our video platform</h2>
            <p className="ep-dim mt-4 max-w-2xl">Songs, stories and short films, real and AI-made. Preview any video, and join free to watch it all. Episovo is still in beta.</p>
          </div>
          <a className="ep-line" href="/episovo">
            More about Episovo
          </a>
        </div>
        <div className="mt-10 grid sm:grid-cols-3 gap-6">
          {[songs[0], songs[3], songs[2]].map((v) => (
            <Video key={v[0]} video={v} place="home" />
          ))}
        </div>
      </div>
    </section>
  )
}

export default function Episovo() {
  return (
    <div className="ep">
      <SEO
        title="Episovo: Watch Free AI Videos, Songs and Stories Online"
        description="Episovo is a free video platform for real and AI-made videos. Preview songs, stories and short films, then join free to watch in full or upload your own."
        path="/episovo"
        crumbs={[["Episovo", "/episovo"]]}
        schema={[
          {
            "@type": "WebSite",
            "@id": `${HOME}/#website`,
            name: "Episovo",
            url: `${HOME}/`,
            description: "Free videos from creators around the world, real and AI-made.",
            publisher: { "@id": `${SITE}/#organization` },
          },
        ]}
      />

      <section className="px-6 md:px-20 pt-28 pb-16">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <Mark />
            <span className="text-2xl font-semibold">Episovo</span>
          </div>
          <h1 className="mt-8 text-5xl md:text-7xl leading-[1.04] max-w-4xl">Press play. It&apos;s free to watch.</h1>
          <p className="ep-dim mt-6 max-w-2xl text-lg">
            Episovo is our video platform for real and AI-made videos. Watch songs, stories and short films from creators, and
            choose the languages you want to see.
          </p>
          <p className="ep-dim mt-4 max-w-2xl">
            Episovo is still in beta. Earning for creators has not started yet. We will tell everyone when it starts.
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <a className="ep-hot" href={to("/", "page")} target="_blank" rel="noopener">
              Watch now
            </a>
            <a className="ep-line" href={to("/library", "page")} target="_blank" rel="noopener">
              Sign in or join free
            </a>
          </div>
        </div>
      </section>

      <section className="px-6 md:px-20 pb-20" aria-labelledby="songs">
        <div className="max-w-7xl mx-auto">
          <h2 id="songs" className="text-3xl md:text-4xl">Start with a song</h2>
          <p className="ep-dim mt-3">AI-made music videos from our channel Digital Beat English.</p>
          <div className="ep-wall mt-8">
            {songs.map((v, i) => (
              <Video key={v[0]} video={v} place="songs" eager={i < 3} />
            ))}
          </div>
        </div>
      </section>

      <section className="ep-night px-6 md:px-20 py-20" aria-labelledby="stories">
        <div className="max-w-7xl mx-auto">
          <h2 id="stories" className="text-3xl md:text-4xl">Ghost stories for the late evening</h2>
          <p className="ep-dim mt-3">Malayalam horror stories from the channel Irul Lokam. Not for children.</p>
          <div className="mt-8 grid md:grid-cols-3 gap-6">
            {stories.map((v) => (
              <Video key={v[0]} video={v} place="stories" lang="ml" />
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 md:px-20 py-20">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-14">
          <div>
            <h2 className="text-3xl md:text-4xl">What an account gives you</h2>
            <ul className="ep-list mt-6">
              <li>Subscribe to channels and find their new videos in one place</li>
              <li>Save videos to your library and make playlists</li>
              <li>Ask for your own channel and upload your videos</li>
            </ul>
            <p className="ep-dim mt-6">Join with Google or your email address. You must be 18 or older to have an account.</p>
          </div>
          <div>
            <h2 className="text-3xl md:text-4xl">For creators</h2>
            <p className="ep-dim mt-6">
              AI videos are welcome when they are original and carry the AI label. Episovo is still in beta, so ads
              and earning have not started yet. We will tell everyone when they start. The rules are already public, so you can see what a channel will need.
            </p>
            <div className="mt-7 flex flex-wrap gap-4">
              <a className="ep-hot" href={to("/creators", "creators")} target="_blank" rel="noopener">
                Start a channel
              </a>
              <a className="ep-line" href={to("/about/earning", "creators")} target="_blank" rel="noopener">
                Read the earning rules
              </a>
            </div>
            <p className="ep-dim mt-7">
              No video yet? Our free <a href="/tools/text-to-video-maker">story to video maker</a> turns a text into one.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
