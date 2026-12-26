import React from "react"
import ReactDOM from "react-dom/client"
import { HelmetProvider } from "react-helmet-async"
import { BrowserRouter } from "react-router-dom"
import { AppRoutes } from "./App"
import { loadText } from "./lib/blog"
import { currentLanguage, prepareTranslation } from "./lib/language"
import { startTracking } from "./lib/track"
import "./index.css"

const root = document.getElementById("root")
const app = (
  <React.StrictMode>
    <HelmetProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </HelmetProvider>
  </React.StrictMode>
)

prepareTranslation()
startTracking(currentLanguage())

// An article needs its text before the page starts.
const article = location.pathname.match(/^(?:\/de)?\/blog\/([^/]+)/)
if (article) await loadText(article[1]).catch(() => {})

// Built pages already contain their HTML. The dev server starts empty.
if (root.hasChildNodes()) {
  ReactDOM.hydrateRoot(root, app)
} else {
  ReactDOM.createRoot(root).render(app)
}
