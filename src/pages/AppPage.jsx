import { Link, useParams } from "react-router-dom"
import SEO from "../components/SEO"
import { SITE } from "../lib/company"
import { apps, AppHelp, AppShowcase } from "./Apps"

// One page per game, built from the `apps` list in Apps.jsx.
export default function AppPage() {
  const { id } = useParams()
  const app = apps.find((item) => item.id === id)

  if (!app) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-32">
        <SEO title="Game not found" noindex />
        <h1 className="text-4xl">Game not found</h1>
        <Link to="/apps" className="mt-8 inline-block underline">
          See all our games
        </Link>
      </div>
    )
  }

  const path = `/apps/${app.id}`
  const others = apps.filter((item) => item !== app)

  return (
    <>
      <SEO
        title={`${app.name} – Free Android Game`}
        description={`${app.name}: ${app.genre.toLowerCase()} game for Android by Framebeat Labs. ${app.features[0]}. ${app.download ? "Free download" : "Coming soon"}.`}
        path={path}
        crumbs={[
          ["Apps & Games", "/apps"],
          [app.name, path],
        ]}
        image={app.video ? `https://i.ytimg.com/vi/${app.video}/hqdefault.jpg` : undefined}
        schema={[
          {
            "@type": ["VideoGame", "MobileApplication"],
            name: app.name,
            description: app.description,
            genre: app.genre,
            url: `${SITE}${path}`,
            image: `${SITE}${app.icon}`,
            operatingSystem: "Android",
            applicationCategory: "GameApplication",
            gamePlatform: "Android",
            ...(app.download && {
              downloadUrl: app.download.url,
              offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
            }),
            author: { "@id": `${SITE}/#organization` },
            publisher: { "@id": `${SITE}/#organization` },
          },
        ]}
      />

      <div className="bg-black text-white min-h-screen overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 pt-10">
          <Link to="/apps" className="text-neutral-400">
            ← All apps and games
          </Link>
        </div>

        <AppShowcase key={app.id} app={app} page />
        <AppHelp install={Boolean(app.download)} />

        <section className="max-w-7xl mx-auto px-6 py-20 border-t border-neutral-900">
          <h2 className="text-3xl md:text-4xl">More games by Framebeat Labs</h2>
          <ul className="mt-8 space-y-6">
            {others.map((item) => (
              <li key={item.id}>
                <Link to={`/apps/${item.id}`} className="flex items-center gap-5">
                  <img
                    src={item.icon}
                    alt=""
                    width="64"
                    height="64"
                    className="h-16 w-16 rounded-2xl border border-neutral-800"
                  />
                  <span>
                    <span className="block text-xl text-white">{item.name}</span>
                    <span className="text-neutral-400">{item.genre}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}
