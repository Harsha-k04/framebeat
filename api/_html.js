export const HOME = "https://www.framebeatlabs.com"
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

// Small pages outside the website itself. script: one fixed line, allowed by its hash.
export function headers(res, hash) {
  res.setHeader("Content-Type", "text/html; charset=utf-8")
  res.setHeader("Cache-Control", "no-store")
  res.setHeader("Referrer-Policy", "no-referrer")
  res.setHeader("X-Frame-Options", "DENY")
  res.setHeader(
    "Content-Security-Policy",
    `default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'${hash ? `; script-src '${hash}'` : ""}`
  )
}

export const html = (title, body, language = "en") => `<!doctype html><html lang="${esc(language)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>${esc(title)} | Framebeat Labs</title>
<style>body{background:#0b0b0b;color:#e5e5e5;font:17px/1.5 system-ui,sans-serif;max-width:680px;margin:0 auto;padding:24px 16px}h1{font-size:26px}h2{margin-top:36px;font-size:20px}article{border:1px solid #333;border-radius:14px;padding:14px 18px;margin:14px 0;background:#151515}.text{white-space:pre-wrap;overflow-wrap:anywhere}.warn{color:#fbbf24}small{color:#999}a{color:#8ec5ff}button{font:inherit;padding:10px 20px;border-radius:10px;border:0;margin-right:10px;cursor:pointer}.yes{background:#4ade80;color:#000}.no{background:#3a3a3a;color:#fff}</style></head><body>${body}</body></html>`
