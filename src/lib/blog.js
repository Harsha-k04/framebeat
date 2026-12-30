import all from "virtual:blog"
import { own, prefix } from "./blog-languages"

export const posts = all.filter((p) => p.language === "en")
export const german = all.filter((p) => p.language === "de")
export const postsIn = (language) => all.filter((p) => p.language === language)
export const address = (post) => `${prefix(post.language)}/blog/${post.slug}`

// German names of the categories
const names = { Sports: "Sport", Health: "Gesundheit", Money: "Geld", Films: "Filme", Games: "Spiele", "Social Good": "Miteinander", "AI Video": "KI-Video", "Creator Income": "Creator", "Video Editing": "Videoschnitt", Music: "Musik", "Brand Growth": "Marketing" }
export const nameOf = (post) => (post.language === "de" ? names : own[post.language]?.names)?.[post.category] || post.category

// Text of the articles opened so far. The build fills in all of them.
export const texts = {}

export async function loadText(slug) {
  if (texts[slug] || !all.some((p) => p.slug === slug)) return texts[slug]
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
  Sports: ["sports", "#fbbf24"],
  Health: ["health", "#2dd4bf"],
  Money: ["money", "#34d399"],
  Films: ["film", "#fb7185"],
  Games: ["games", "#818cf8"],
  "Social Good": ["good", "#60a5fa"],
}
export const look = (category) => looks[category] ?? looks["Brand Growth"]

export const niceDate = (date, language = "en") =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString(language === "de" ? "de-DE" : own[language]?.date ?? "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  })

// One page for each topic: [address, category, title, description, text on the page]
export const topics = [
  ["sports", "Sports", "Sports Rules Explained Simply: Every Sport", "Rules, scoring and team sizes for cricket, football, tennis, basketball and more, in simple words.", "Rules, scoring and team sizes, explained so that a first-time viewer can follow the game."],
  ["health", "Health", "Healthy Habits: Sleep, Steps and Daily Life", "Everyday health questions answered with research and official advice, in simple words.", "Everyday questions answered with research and official advice. For your own symptoms or medicines, please ask a doctor."],
  ["money", "Money", "Money Basics: Saving, Interest and Budgets", "Saving, budgets, loans and interest explained with worked examples and free calculators.", "Saving, budgets and interest with worked examples. General information, not advice for your own case."],
  ["films", "Films", "Films Explained: Genres, Scripts and How Movies Work", "Film genres, scripts, camera words and how movies are made and sold, in simple words.", "How films are planned, made and sold, for viewers and for people who want to make one."],
  ["games", "Games", "Games: How They Work and How to Make One", "Mobile games, how games are made, and tips for players and first-time makers.", "For players and for people who want to make their first game. We make mobile games ourselves."],
  ["social-good", "Social Good", "Social Good: Stay Safe Online and Help Others", "How to volunteer, give blood, spot scams and help people around you, with trusted sources.", "Small things that make life safer and better for the people around you."],
  ["youtube", "YouTube", "YouTube Tips: Growth, Money and Channel Ideas", "How to grow a YouTube channel, earn money and choose ideas, with the official rules.", "Growth, money and channel ideas, checked against YouTube's own rules."],
  ["instagram", "Instagram", "Instagram Tips: Reels, Sizes and Posting Times", "Reels sizes, posting times and ideas for creators and small businesses.", "Reels, sizes and posting times for creators and small businesses."],
  ["ai-video", "AI Video", "AI Video Guides: Tools, Prompts and Costs", "How to make AI videos, write prompts and stay inside the platform rules.", "How to make AI videos, write prompts and stay inside the platform rules."],
].map(([id, name, title, description, text]) => ({ id, name, title, description, text }))

export const inTopic = (topic) => posts.filter((p) => p.category === topic.name)
