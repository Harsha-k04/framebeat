import { Helmet } from "react-helmet-async"
import { SITE, organization } from "../lib/company"

// Sets everything Google and social apps read about a page.
// path:   the page address without the domain, for example "/apps"
// crumbs: [[name, path], ...] from the home page down to this page
// schema: extra schema.org objects that describe this page
export default function SEO({
  title,
  description,
  path = "/",
  image = `${SITE}/og-image.jpg`,
  type = "website",
  crumbs = [],
  schema = [],
  noindex = false,
}) {
  const siteName = "Framebeat Labs"
  const fullTitle = title.includes("Framebeat") ? title : `${title} | ${siteName}`
  const url = `${SITE}${path}`

  const graph = [organization, ...schema]
  if (crumbs.length) {
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: [["Home", "/"], ...crumbs].map(([name, to], i) => ({
        "@type": "ListItem",
        position: i + 1,
        name,
        item: `${SITE}${to}`,
      })),
    })
  }

  if (noindex) {
    return (
      <Helmet>
        <title>{fullTitle}</title>
        <meta name="robots" content="noindex" />
      </Helmet>
    )
  }

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="robots" content="index, follow, max-image-preview:large" />
      <link rel="canonical" href={url} />

      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={siteName} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={image} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />

      <script type="application/ld+json">
        {JSON.stringify({ "@context": "https://schema.org", "@graph": graph })}
      </script>
    </Helmet>
  )
}
