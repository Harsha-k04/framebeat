import { Link } from "react-router-dom"
import SEO from "../components/SEO"
import { ServiceIcon } from "../components/ServiceMotion"
import { tools } from "../lib/tools"

export default function Tools() {
  return (
    <>
      <SEO
        title={`${tools.length} Free Online Tools for Creators, Sports & Money | Framebeat`}
        description="Free text to speech, AI video prompt generator, YouTube checkers, net run rate and fixture tools, compound interest, loan EMI and running pace calculators."
        path="/tools"
        crumbs={[["Free Tools", "/tools"]]}
      />
      <div className="max-w-7xl mx-auto px-6 pt-32 pb-24">
        <h1 className="text-4xl md:text-6xl tracking-tight">Free online tools</h1>
        <p className="mt-5 text-lg text-neutral-400 max-w-2xl">
          They work in your browser. No sign up, and your files never leave your device.
        </p>
        <div className="mt-14 grid md:grid-cols-2 xl:grid-cols-3 gap-7">
          {tools.map((t) => (
            <Link
              key={t.id}
              to={`/tools/${t.id}`}
              className="rounded-3xl border border-neutral-800 bg-neutral-900 hover:border-neutral-600 transition p-8"
            >
              <span style={{ color: t.color }}>
                <ServiceIcon scene={t.scene} />
              </span>
              <h2 className="mt-6 text-2xl">
                <span translate="no">{t.name}</span>
                <span className="block mt-2 text-base" style={{ color: t.color }}>
                  {t.what}
                </span>
              </h2>
              <p className="mt-3 text-neutral-400">{t.short}</p>
            </Link>
          ))}
        </div>
      </div>
    </>
  )
}
