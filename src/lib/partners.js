// Companies that pay us a commission. A partner without a link is not shown.
// Only tools that fit get a partner, and the box always says that we earn from it.
const partners = {
  fliki: {
    name: "Fliki",
    link: "https://fliki.ai/?via=framebeatlabs",
    title: "Want AI-made scenes and avatars?",
    text: "Our tools are free. Fliki is a paid AI video tool by another company. It has a small free plan, so you can try it first.",
  },
  elevenlabs: {
    name: "ElevenLabs",
    link: "https://try.elevenlabs.io/4yk5ildtnlh8",
    title: "Need a more natural voice?",
    text: "Our voices are free. ElevenLabs is a paid AI voice tool by another company, with more lifelike voices.",
  },
  vidiq: {
    name: "vidIQ",
    link: "https://vidiq.com/framebeatlabs",
    title: "Want to know what people search for on YouTube?",
    text: "vidIQ is a tool by another company that shows search words and ideas for your channel.",
  },
  metricool: {
    name: "Metricool",
    link: "https://i.mtr.cool/framebeatlabs",
    title: "Want your posts to publish themselves?",
    text: "Metricool is a tool by another company that plans and publishes posts for you, and shows how they did.",
  },
  riverside: {
    name: "Riverside",
    link: "",
    title: "Ready to record?",
    text: "Riverside is a tool by another company for recording podcasts and video interviews in the browser.",
  },
}

// The first partner with a link is shown.
const fits = {
  "text-to-speech": ["elevenlabs", "fliki"],
  "text-to-video-maker": ["fliki"],
  "photo-to-video-maker": ["fliki"],
  "ai-video-prompt-generator": ["fliki"],
  "youtube-monetization-checker": ["vidiq"],
  "youtube-title-checker": ["vidiq"],
  "thumbnail-preview": ["vidiq"],
  "content-calendar": ["metricool"],
  "hook-generator": ["metricool"],
  "reels-size-checker": ["metricool"],
  "podcast-questions": ["riverside"],
  "script-timer": ["riverside"],
}

export const partnerFor = (tool) => fits[tool]?.map((id) => partners[id]).find((p) => p.link)
