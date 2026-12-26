import { Link } from "react-router-dom"
import SEO from "../components/SEO"
import { ServiceIcon } from "../components/ServiceMotion"
import { tools } from "../lib/tools"

export default function Tools() {
  return (
    <>
      <SEO
        title="13 Free Tools for YouTube & Instagram Creators | Framebeat Labs"
        description="Free AI video prompt generator, hook generator, YouTube title and monetization checker, thumbnail tester, teleprompter, content calendar and more."
        path="/tools"
        crumbs={[["Free Tools", "/tools"]]}
      />
      <div className="max-w-7xl mx-auto px-6 pt-32 pb-24">
        <h1 className="text-4xl md:text-6xl tracking-tight">Free tools for creators</h1>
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
              <h2 className="mt-6 text-2xl">{t.name}</h2>
              <p className="mt-3 text-neutral-400">{t.short}</p>
            </Link>
          ))}
        </div>
      </div>
    </>
  )
}
