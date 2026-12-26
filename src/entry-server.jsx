import { renderToString } from "react-dom/server"
import { HelmetProvider } from "react-helmet-async"
import { StaticRouter } from "react-router"
import { AppRoutes } from "./App"
import all from "virtual:blog-all"
import { texts } from "./lib/blog"

Object.assign(texts, all)

// Used only during the build, to save each page as ready-made HTML.
export function render(path) {
  const context = {}
  const html = renderToString(
    <HelmetProvider context={context}>
      <StaticRouter location={path}>
        <AppRoutes />
      </StaticRouter>
    </HelmetProvider>
  )
  const { title, meta, link, script } = context.helmet
  const head = [title, meta, link, script].map(String).join("\n    ")
  return { html, head }
}
