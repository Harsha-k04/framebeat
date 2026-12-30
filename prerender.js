import fs from "node:fs"
import path from "node:path"
import { build } from "vite"
import { articles } from "./blog-plugin.js"
import { prefix, writtenIn } from "./src/lib/blog-languages.js"

// After the normal build, saves every page listed in public/sitemap.xml as its
// own HTML file, so Google and social apps can read it without JavaScript.
// New page: add its route in src/App.jsx and its address in public/sitemap.xml.
// Blog articles are added here by themselves.
export default function prerender() {
  let config
  return {
    name: "prerender",
    apply: (_, env) => env.command === "build" && !env.isSsrBuild,
    configResolved(c) {
      config = c
    },
    async closeBundle() {
      const root = config.root
      const dist = path.resolve(root, config.build.outDir)
      const temp = path.resolve(root, "node_modules/.prerender")

      await build({
        root,
        logLevel: "warn",
        ssr: { noExternal: ["react-helmet-async"] },
        build: { ssr: "src/entry-server.jsx", outDir: temp, emptyOutDir: true, copyPublicDir: false },
      })
      const { render } = await import(`file://${temp}/entry-server.js?${Date.now()}`)

      const template = fs.readFileSync(path.join(dist, "index.html"), "utf8")
      const save = (route, file) => {
        const { html, head } = render(route)
        const page = template
          .replace('<html lang="en">', `<html lang="${writtenIn(route)}">`)
          .replace(/<title>[^]*?<\/title>/, () => head)
          .replace('<div id="root"></div>', () => `<div id="root">${html}</div>`)
        fs.mkdirSync(path.dirname(path.join(dist, file)), { recursive: true })
        fs.writeFileSync(path.join(dist, file), page)
        return page
      }

      const blog = articles().map(
        ({ meta }) => `  <url><loc>https://www.framebeatlabs.com${prefix(meta.language)}/blog/${meta.slug}</loc><lastmod>${meta.updated ?? meta.date}</lastmod></url>\n`
      )
      // A topic gets its own page as soon as it has an article.
      const used = new Set(articles().flatMap(({ meta }) => (meta.language === "en" ? meta.category : [])))
      const topicPages = [...fs.readFileSync(path.join(root, "src/lib/blog.js"), "utf8").matchAll(/^ {2}\["([a-z-]+)", "([^"]+)", "/gm)]
        .filter(([, , name]) => used.has(name))
        .map(([, id]) => `  <url><loc>https://www.framebeatlabs.com/blog/topic/${id}</loc></url>\n`)
      for (const code of new Set(articles().map(({ meta }) => meta.language))) {
        if (code !== "en") topicPages.push(`  <url><loc>https://www.framebeatlabs.com/${code}/blog</loc></url>\n`)
      }
      const sitemap = fs
        .readFileSync(path.join(root, "public/sitemap.xml"), "utf8")
        .replace("</urlset>", () => `${blog.join("")}${topicPages.join("")}</urlset>`)
      fs.writeFileSync(path.join(dist, "sitemap.xml"), sitemap)
      const routes = [...sitemap.matchAll(/<loc>https:\/\/www\.framebeatlabs\.com(.*?)<\/loc>/g)].map((m) => m[1])
      for (const route of routes) {
        const page = save(route, path.join(route, "index.html"))
        if (page.includes('content="noindex"') || !page.includes('rel="canonical"')) {
          throw new Error(`${route} is in sitemap.xml but has no page`)
        }
      }
      save("/open-source", "open-source/index.html")
      save("/404", "404.html")
      config.logger.info(`Prerendered ${routes.length} pages`)
    },
  }
}
