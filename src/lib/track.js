// Visitor statistics with Google Analytics (property "Framebeat Labs website").
// Pages, scrolling, outside links and time are measured by Google Analytics
// itself. The events below are our own.
const ID = "G-CNED4LJQHG"
const HOSTS = ["www.framebeatlabs.com", "www-framebeatlabs-com.translate.goog"]

export function track(event, details) {
  window.gtag?.("event", event, details)
}

export function startTracking(language) {
  // Open framebeatlabs.com/?nostats once to leave your own visits out.
  let own = false
  try {
    if (new URLSearchParams(location.search).has("nostats")) localStorage.setItem("nostats", "1")
    own = localStorage.getItem("nostats") === "1"
  } catch {
    // Storage is blocked. Count the visit.
  }
  if (own || !HOSTS.includes(location.hostname)) return

  window.dataLayer = window.dataLayer || []
  window.gtag = function () {
    window.dataLayer.push(arguments)
  }
  // No cookies in countries where people must be asked first.
  window.gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
    region: "AT BE BG HR CY CZ DK EE FI FR DE GR HU IS IE IT LV LI LT LU MT NL NO PL PT RO SK SI ES SE CH GB".split(" "),
  })
  window.gtag("js", new Date())
  window.gtag("config", ID, { reading_language: language })

  const tag = document.createElement("script")
  tag.async = true
  tag.src = `https://www.googletagmanager.com/gtag/js?id=${ID}`
  document.head.append(tag)

  addEventListener(
    "click",
    (e) => {
      const link = e.target.closest?.("a[href]")
      const tool = e.target.closest?.(".tool, .sm-mus, .xt-alone") && e.target.closest("button, label.btn")
      if (tool) track("tool_use", { tool: location.pathname.split("/").pop(), action: (tool.ariaLabel || tool.innerText).slice(0, 60) })
      if (!link) return
      const to = link.href
      const name = link.innerText.trim().slice(0, 80)
      if (/\.apk($|\?)|play\.google\.com\/store|app\.mi\.com|phonepeappstore|indusappstore/i.test(to)) track("app_download", { link_url: to, link_text: name })
      else if (to.startsWith("https://wa.me/?")) track("share", { method: "WhatsApp", item_id: location.pathname })
      else if (/^(mailto|tel):/.test(to)) track("contact_click", { method: to.split(":")[0] })
      else if (/\/contact$/.test(link.pathname)) track("contact_click", { method: "page", link_text: name })
    },
    true
  )

  addEventListener(
    "play",
    (e) => {
      if (e.target.controls && !e.target.dataset.counted) {
        e.target.dataset.counted = "1"
        track("video_play", { video: e.target.currentSrc.split("/").pop() })
      }
    },
    true
  )
}
