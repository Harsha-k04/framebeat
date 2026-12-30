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

// Built pages already contain their HTML. The dev server starts empty.
const start = () => (root.hasChildNodes() ? ReactDOM.hydrateRoot(root, app) : ReactDOM.createRoot(root).render(app))

// An article needs its text before the page starts. No "await" here: the text
// files import this file, so both would wait for each other forever.
const article = location.pathname.match(/^(?:\/[a-z]{2})?\/blog\/([^/]+)/)
if (article) loadText(article[1]).then(start, start)
else start()
