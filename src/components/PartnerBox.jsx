import { partnerFor } from "../lib/partners"
import { track } from "../lib/track"

export default function PartnerBox({ tool }) {
  const partner = partnerFor(tool)
  if (!partner) return null
  return (
    <aside className="mt-6 rounded-2xl border border-neutral-700 bg-neutral-900 p-6" aria-label="Partner link">
      <h2 className="text-xl">{partner.title}</h2>
      <p className="mt-2 text-neutral-400">{partner.text}</p>
      <a
        className="mt-5 inline-block rounded-xl bg-white text-black px-6 py-3 font-semibold"
        href={partner.link}
        target="_blank"
        rel="sponsored noopener"
        onClick={() => track("partner_click", { method: `${partner.name}, ${tool}` })}
      >
        Try {partner.name}
      </a>
      <p className="mt-4 text-sm text-neutral-400">Partner link: we are an independent affiliate. If you buy a plan, {partner.name} pays us a commission.</p>
    </aside>
  )
}
