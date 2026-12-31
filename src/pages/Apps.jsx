import { useEffect, useRef, useState } from "react"
import { motion } from "framer-motion"
import { Link } from "react-router-dom"
import SEO from "../components/SEO"
import ghostIcon from "../assets/ghost-hunter-icon.webp"
import stormIcon from "../assets/stormbreak-icon.webp"
import neonIcon from "../assets/neon-salvagers-icon.webp"
import neonArt from "../assets/neon-salvagers-art.webp"
import dhaariIcon from "../assets/ustad-dhaari-icon.svg"

function GhostArt() {
  return (
    <svg viewBox="0 0 800 450" role="img" aria-label="Ghost Hunter artwork: a ghost with glowing red eyes" className="w-full rounded-3xl border border-neutral-800">
      <defs>
        <radialGradient id="gh-bg" cx="50%" cy="110%" r="95%">
          <stop offset="0" stopColor="#8a1538" />
          <stop offset="0.5" stopColor="#2a1230" />
          <stop offset="1" stopColor="#0a0c18" />
        </radialGradient>
        <linearGradient id="gh-body" x1="0" x2="1">
          <stop offset="0.45" stopColor="#dbe4f5" />
          <stop offset="0.75" stopColor="#8f9bb8" />
        </linearGradient>
        <linearGradient id="gh-beam" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd9a8" stopOpacity="0.7" />
          <stop offset="1" stopColor="#ffd9a8" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="800" height="450" fill="url(#gh-bg)" />
      <path d="M350 210 L60 380 L150 450 L370 290Z" fill="url(#gh-beam)" />
      <path d="M300 180a100 100 0 0 1 200 0v170a25 28 0 0 1-50 0a25 28 0 0 1-50 0a25 28 0 0 1-50 0a25 28 0 0 1-50 0z" fill="url(#gh-body)" />
      <ellipse cx="360" cy="185" rx="27" ry="32" fill="#0a0a12" />
      <ellipse cx="440" cy="185" rx="27" ry="32" fill="#0a0a12" />
      <circle cx="360" cy="187" r="14" fill="#ff3b26" />
      <circle cx="440" cy="187" r="14" fill="#ff3b26" />
      <ellipse cx="400" cy="265" rx="24" ry="38" fill="#0a0a12" />
    </svg>
  )
}

function StormArt() {
  return (
    <svg viewBox="0 0 800 450" role="img" aria-label="Stormbreak artwork: a lighthouse on a floating island" className="w-full rounded-3xl border border-neutral-800">
      <defs>
        <linearGradient id="sb-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2f2a63" />
          <stop offset="0.65" stopColor="#5f4a9a" />
          <stop offset="1" stopColor="#8d83b5" />
        </linearGradient>
        <linearGradient id="sb-left" x1="1" x2="0">
          <stop offset="0" stopColor="#ffd98a" stopOpacity="0.95" />
          <stop offset="1" stopColor="#ff9a7a" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id="sb-right" x1="0" x2="1">
          <stop offset="0" stopColor="#ffd98a" stopOpacity="0.95" />
          <stop offset="1" stopColor="#ff9a7a" stopOpacity="0.1" />
        </linearGradient>
      </defs>
      <rect width="800" height="450" fill="url(#sb-sky)" />
      <path d="M390 108 L0 30 V190Z" fill="url(#sb-left)" />
      <path d="M410 108 L800 10 V180Z" fill="url(#sb-right)" />
      <path d="M90 330 L230 330 L175 400 L150 415Z" fill="#4a3a63" />
      <ellipse cx="160" cy="330" rx="70" ry="13" fill="#7a6ab0" />
      <path d="M590 350 L730 350 L670 425 L640 410Z" fill="#6b4a3a" />
      <ellipse cx="660" cy="350" rx="70" ry="13" fill="#c9a266" />
      <path d="M270 300 L530 300 L460 385 L405 440 L340 390Z" fill="#6b4a45" />
      <path d="M400 300 L530 300 L460 385 L405 440Z" fill="#4c3440" />
      <ellipse cx="400" cy="300" rx="130" ry="24" fill="#6fa858" />
      <path d="M368 135 H432 L444 300 H356Z" fill="#f3f1ec" />
      <path d="M365 170 H435 L438 205 H362Z M360 240 H440 L442 272 H358Z" fill="#e2452f" />
      <rect x="390" y="272" width="20" height="28" fill="#241a22" />
      <rect x="360" y="127" width="80" height="9" rx="3" fill="#3b4a3c" />
      <rect x="376" y="92" width="48" height="35" fill="#fff4cf" />
      <path d="M366 92 L400 62 L434 92Z" fill="#e8823a" />
      <path d="M310 235 L332 290 H288Z M492 240 L512 292 H472Z" fill="#2f8a57" />
    </svg>
  )
}

function NeonArt() {
  return (
    <img
      src={neonArt}
      alt="Neon Salvagers artwork: Juno facing the giant Foreman robot"
      width="1280"
      height="720"
      className="w-full rounded-3xl border border-neutral-800"
    />
  )
}

function DhaariArt() {
  return (
    <svg viewBox="0 0 800 450" role="img" aria-label="Ustad Dhaari artwork: a tiger mechanic in front of tiger stripes" className="w-full rounded-3xl border border-neutral-800">
      <defs>
        <radialGradient id="ud-bg" cx="70%" cy="50%" r="80%">
          <stop offset="0" stopColor="#f0922b" />
          <stop offset="0.55" stopColor="#c4491f" />
          <stop offset="1" stopColor="#4a1424" />
        </radialGradient>
        <clipPath id="ud-clip">
          <circle cx="585" cy="225" r="150" />
        </clipPath>
      </defs>
      <rect width="800" height="450" fill="url(#ud-bg)" />
      <path d="M0 0 H120 L250 95Z M210 0 H300 L330 70Z M0 110 V170 L190 140Z M0 330 V400 L210 340Z M90 450 H200 L280 375Z M330 450 H410 L400 390Z M800 60 V0 H720Z M800 450 V380 L735 450Z" fill="#2a1016" />
      <circle cx="585" cy="225" r="158" fill="#f6e7cf" />
      <image href={dhaariIcon} x="435" y="75" width="300" height="300" clipPath="url(#ud-clip)" />
      <text x="48" y="215" fill="#fff6e6" fontSize="66" fontWeight="800" fontFamily="sans-serif">USTAD</text>
      <text x="48" y="285" fill="#fff6e6" fontSize="66" fontWeight="800" fontFamily="sans-serif">DHAARI</text>
      <text x="50" y="325" fill="#fff6e6" fontSize="26" fontFamily="sans-serif">City of Legends</text>
    </svg>
  )
}

// To add an app, add an entry here. To add a store button, add to `stores`.
export const apps = [
  {
    id: "ustad-dhaari",
    name: "Ustad Dhaari: City of Legends",
    genre: "3D action and racing",
    Art: DhaariArt,
    icon: dhaariIcon,
    video: "kXF-24HCrQ8",
    trailers: [
      { label: "English", id: "kXF-24HCrQ8" },
      { label: "Hindi", id: "4EVNuoKCCWw" },
    ],
    status: "Available now",
    live: true,
    description:
      "Ustad Dhaari is a tiger mechanic who just wants to drink his tea in peace. When the Foreman's crew tries to take over his street, he and his son Tadka fight back.",
    features: [
      "Fight crowds and a giant rhino boss",
      "Chase a runaway auto-rickshaw and race five rivals",
      "Explore the city and find 15 hidden radio tapes",
      "Hindi and English voices, with subtitles in both",
    ],
    stores: [
      {
        label: "Get it on Xiaomi GetApps",
        url: "https://global.app.mi.com/details?id=com.framebeatlabs.ustaddhaari",
      },
    ],
    download: {
      url: "https://github.com/Harsha-k04/framebeat/releases/download/games/UstadDhaari-1.0.1.apk",
      details: "Version 1.0.1, 56 MB, Android 8 or newer",
    },
    play: {
      url: "/play/ustad-dhaari",
      details:
        "On iPhone, iPad or computer, play in your browser with nothing to install. The first load is about 40 MB and can take a minute or two",
    },
    storeNote: "Coming soon to Google Play and PhonePe Appstore.",
    note: "Free. The Android version contains ads. For ages 13 and up.",
    privacy: "/ustad-dhaari-privacy.html",
  },
  {
    id: "ghost-hunter",
    name: "Ghost Hunter: The Last Survivor",
    genre: "First-person horror survival",
    Art: GhostArt,
    icon: ghostIcon,
    video: "LUGj1RwwRMo",
    status: "Available now",
    live: true,
    description:
      "Search haunted villages, hospitals and forests with a flashlight and a spirit gun. Find the keys, face the bosses and stay alive until the end.",
    features: [
      "100 levels across 10 haunted places",
      "20 kinds of ghosts, plus boss fights",
      "On-foot escapes and car chases",
      "Weapons and gear you upgrade as you play",
    ],
    stores: [
      {
        label: "Get it on Xiaomi GetApps",
        url: "https://global.app.mi.com/details?id=com.ghosthunter.lastsurvivor",
      },
    ],
    download: {
      url: "https://github.com/Harsha-k04/framebeat/releases/download/games/GhostHunter-0.9.5.apk",
      details: "Version 0.9.5, 84 MB, Android 10 or newer",
    },
    storeNote: "Coming soon to Google Play.",
    note: "Free, contains ads. Sign in with Google or play as a guest. Scary scenes, not for young children.",
    privacy: "/privacy.html",
  },
  {
    id: "stormbreak",
    name: "Last Light: Stormbreak",
    genre: "Floating-island survival",
    Art: StormArt,
    icon: stormIcon,
    video: "cP3KnY6NTAg",
    status: "Available now",
    live: true,
    description:
      "Glide onto a chain of floating islands as a supernatural storm closes in. Bridges fall, new routes open, and only the last light is safe.",
    features: [
      "32-survivor matches against computer-controlled rivals",
      "Solo, duos, squads and a 4v4 arena",
      "Build bridges, raise shield walls, drop decoys",
      "Outfits and emotes to earn, no paid weapon advantages",
    ],
    stores: [
      {
        label: "Get it on Xiaomi GetApps",
        url: "https://global.app.mi.com/details?id=com.lastlight.stormbreak",
      },
      {
        label: "Get it on PhonePe Appstore",
        url: "https://indusapp.store/pts9sxr6",
      },
    ],
    download: {
      url: "https://github.com/Harsha-k04/framebeat/releases/download/games/Stormbreak-1.0.4.apk",
      details: "Version 1.0.4, 4.5 MB, Android 8 or newer",
    },
    storeNote: "Coming soon to Google Play.",
    note: "Free, contains ads. For ages 13 and up.",
    privacy: "/stormbreak-privacy.html",
  },
  {
    id: "neon-salvagers",
    name: "Neon Salvagers",
    genre: "Sci-fi survival roguelite",
    Art: NeonArt,
    icon: neonIcon,
    video: "ssEGsI5R-O4",
    status: "Available now",
    live: true,
    description:
      "You are Juno Vale, trapped on a space station whose repair robots have turned hostile. Dodge the swarm, build a new weapon setup each run and take down the Foreman.",
    features: [
      "Quick runs of about 10 minutes",
      "Three weapons that work together",
      "19 upgrades to mix each run",
      "Five kinds of bots and a giant boss",
    ],
    stores: [
      {
        label: "Get it on Xiaomi GetApps",
        url: "https://global.app.mi.com/details?id=com.framebeatlabs.neonsalvagers",
      },
    ],
    download: {
      url: "https://github.com/Harsha-k04/framebeat/releases/download/games/NeonSalvagers-0.1.2.apk",
      details: "Version 0.1.2, 60 MB, Android 7 or newer",
    },
    storeNote: "Coming soon to Google Play.",
    note: "Free, contains ads. For ages 13 and up.",
    privacy: "/neon-salvagers-privacy.html",
  },
]

// Plays the YouTube trailer, muted, while it is on screen. Browsers only allow
// autoplay without sound; viewers can turn the sound on in the player.
function AutoVideo({ id, title, children }) {
  const box = useRef(null)
  const frame = useRef(null)
  const [loaded, setLoaded] = useState(false)
  const [autoplay] = useState(
    () =>
      typeof window !== "undefined" &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setLoaded(true)
        if (!autoplay || !frame.current) return
        frame.current.contentWindow.postMessage(
          JSON.stringify({
            event: "command",
            func: entry.isIntersecting ? "playVideo" : "pauseVideo",
            args: [],
          }),
          "*"
        )
      },
      { threshold: 0.4 }
    )
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [autoplay])

  const params = new URLSearchParams({
    autoplay: autoplay ? "1" : "0",
    mute: "1",
    loop: "1",
    playlist: id,
    playsinline: "1",
    rel: "0",
    enablejsapi: "1",
  })

  return (
    <div
      ref={box}
      className="relative aspect-video overflow-hidden rounded-3xl border border-neutral-800 bg-neutral-950"
    >
      {loaded ? (
        <iframe
          ref={frame}
          src={`https://www.youtube-nocookie.com/embed/${id}?${params}`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="absolute inset-0 h-full w-full"
        />
      ) : (
        children
      )}
    </div>
  )
}

export function AppShowcase({ app, flip, page }) {
  const { Art } = app
  const [video, setVideo] = useState(app.video)
  const Name = page ? "h1" : "h2"

  return (
    <section
      id={app.id}
      className="max-w-7xl mx-auto px-6 py-20 border-t border-neutral-900 scroll-mt-20"
    >
      <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
        <div className={`min-w-0 ${flip ? "lg:order-2" : ""}`}>
          {video ? (
            <AutoVideo key={video} id={video} title={`${app.name} trailer`}>
              <Art />
            </AutoVideo>
          ) : (
            <Art />
          )}
          {app.trailers && (
            <div className="mt-4 flex items-center gap-3">
              <span className="text-neutral-400">Trailer language</span>
              {app.trailers.map((trailer) => (
                <button
                  key={trailer.id}
                  type="button"
                  aria-pressed={video === trailer.id}
                  onClick={() => setVideo(trailer.id)}
                  className={`px-4 py-2 rounded-xl border transition ${
                    video === trailer.id
                      ? "border-white bg-white text-black"
                      : "border-neutral-700 text-neutral-300 hover:border-neutral-400"
                  }`}
                >
                  {trailer.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-4">
            <span
              className={`px-3 py-1 rounded-full text-xs font-medium ${
                app.live
                  ? "bg-white text-black"
                  : "border border-neutral-700 text-neutral-300"
              }`}
            >
              {app.status}
            </span>
            <span className="text-neutral-400">{app.genre}</span>
          </div>

          <div className="mt-6 flex items-center gap-5">
            <img
              src={app.icon}
              alt={`${app.name} app icon`}
              width="144"
              height="144"
              className="h-16 w-16 shrink-0 rounded-2xl border border-neutral-800 md:h-24 md:w-24"
            />
            <Name className="min-w-0 text-3xl md:text-5xl leading-tight">
              {page ? (
                app.name
              ) : (
                <Link to={`/apps/${app.id}`}>{app.name}</Link>
              )}
            </Name>
          </div>

          <p className="mt-5 text-lg text-neutral-400">{app.description}</p>

          <ul className="mt-6 space-y-3 text-neutral-300">
            {app.features.map((feature) => (
              <li key={feature} className="flex gap-3">
                <span aria-hidden="true" className="text-neutral-500">
                  –
                </span>
                {feature}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            {app.download && (
              <a
                href={app.download.url}
                className="px-8 py-4 bg-white text-black hover:text-black rounded-xl font-medium hover:bg-neutral-200 transition"
              >
                {app.play ? "Download for Android" : "Download Now"}
              </a>
            )}
            {app.play && (
              <a
                href={app.play.url}
                className="px-8 py-4 border border-neutral-700 rounded-xl hover:border-neutral-400 transition"
              >
                Play on iPhone or computer
              </a>
            )}
            {app.stores.map((store) => (
              <a
                key={store.url}
                href={store.url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-8 py-4 border border-neutral-700 rounded-xl hover:border-neutral-400 transition"
              >
                {store.label}
              </a>
            ))}
            <span className="text-neutral-300">{app.storeNote}</span>
          </div>

          {app.download && (
            <p className="mt-4 text-neutral-400">
              {app.download.details}.{" "}
              <a href="#install" className="underline">
                How to install
              </a>
            </p>
          )}

          {app.play && (
            <p className="mt-4 text-neutral-400">{app.play.details}.</p>
          )}

          <p className="mt-6 text-neutral-400">
            {app.note}
            {app.privacy && (
              <>
                {" "}
                <a href={app.privacy} className="underline">
                  Privacy policy
                </a>
              </>
            )}
          </p>
        </div>
      </div>
    </section>
  )
}

export default function Apps() {
  return (
    <>
      <SEO
        title="Free Android Games: Horror, Survival, Roguelite | Framebeat Labs"
        description="Android games by Framebeat Labs & Media LLP: Ustad Dhaari: City of Legends, Ghost Hunter: The Last Survivor, Last Light: Stormbreak and Neon Salvagers."
        path="/apps"
        crumbs={[["Apps & Games", "/apps"]]}
      />

      <div className="bg-black text-white min-h-screen overflow-hidden">
        <section className="max-w-7xl mx-auto px-6 pt-20 pb-16">
          <motion.div
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-5xl md:text-7xl leading-[1.05]">
              Our Apps
              <span className="block text-neutral-300">
                Android Games We Make
              </span>
            </h1>
            <p className="mt-8 text-lg md:text-xl text-neutral-400 max-w-3xl">
              Framebeat Labs also builds and publishes its own mobile games.
            </p>
          </motion.div>
        </section>

        {apps.map((app, index) => (
          <AppShowcase key={app.id} app={app} flip={index % 2 === 1} />
        ))}

        <AppHelp />
      </div>
    </>
  )
}

export function AppHelp({ install = true }) {
  return (
    <>
        {install && <section
          id="install"
          className="max-w-7xl mx-auto px-6 py-20 border-t border-neutral-900 scroll-mt-20"
        >
          <h2 className="text-3xl md:text-4xl">How to install from this website</h2>
          <ol className="mt-6 max-w-3xl list-decimal space-y-3 pl-5 text-neutral-300">
            <li>On your Android phone, tap the download button and wait for the file.</li>
            <li>
              Open the file. If your phone asks, allow your browser to install
              apps.
            </li>
            <li>Tap Install, then open the game.</li>
          </ol>
          <p className="mt-6 max-w-3xl text-neutral-400">
            Only download our games from this page or an official app store.
            Website versions do not update by themselves, so check here for new
            versions. To move to the Google Play version later, uninstall this
            one first. That removes progress saved on your phone.
          </p>
        </section>}

        <section className="max-w-7xl mx-auto px-6 py-20 border-t border-neutral-900">
          <h2 className="text-3xl md:text-4xl">Need help with a game?</h2>
          <p className="mt-4 text-neutral-400">
            Email{" "}
            <a href="mailto:framebeatlabs@gmail.com" className="underline">
              framebeatlabs@gmail.com
            </a>{" "}
            or use our{" "}
            <Link to="/contact" className="underline">
              contact page
            </Link>
            .
          </p>
        </section>
    </>
  )
}
