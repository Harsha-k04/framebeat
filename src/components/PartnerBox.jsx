import { track } from "../lib/track"

// Our Fliki partner link. The text must always say that we earn from it.
const LINK = "https://fliki.ai/?via=framebeatlabs"

export default function PartnerBox({ place }) {
  return (
    <aside className="mt-6 rounded-2xl border border-neutral-700 bg-neutral-900 p-6" aria-label="Partner link">
      <h2 className="text-xl">Want AI-made scenes and avatars?</h2>
      <p className="mt-2 text-neutral-400">
        Our tool is free and uses photos. Fliki is a paid AI video tool by another company. It has a small free plan, so you can
        try it first.
      </p>
      <a
        className="mt-5 inline-block rounded-xl bg-white text-black px-6 py-3 font-semibold"
        href={LINK}
        target="_blank"
        rel="sponsored noopener"
        onClick={() => track("partner_click", { method: `fliki_${place}` })}
      >
        Try Fliki
      </a>
      <p className="mt-4 text-sm text-neutral-400">Partner link: if you buy a plan, Fliki pays us a commission.</p>
    </aside>
  )
}
