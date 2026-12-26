import posts from "virtual:blog"

export { posts }

// Text of the articles opened so far. The build fills in all of them.
export const texts = {}

export async function loadText(slug) {
  if (texts[slug] || !posts.some((p) => p.slug === slug)) return texts[slug]
  const { default: load } = await import("virtual:blog-load")
  texts[slug] = (await load[slug]()).default
  return texts[slug]
}

// Look of each category: [moving icon, color]
const looks = {
  YouTube: ["youtube", "#ff6b6b"],
  Instagram: ["social", "#38bdf8"],
  "AI Video": ["ai", "#a78bfa"],
  "Creator Income": ["influencer", "#f472b6"],
  Podcast: ["podcast", "#fb7147"],
  "Video Editing": ["content", "#c4b5fd"],
  Music: ["music", "#4ade80"],
  "Brand Growth": ["brand", "#f5b04c"],
}
export const look = (category) => looks[category] ?? looks["Brand Growth"]

export const niceDate = (date) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  })
