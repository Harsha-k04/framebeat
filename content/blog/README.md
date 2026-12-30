# Blog articles

One file per article: `YYYY-MM-DD-page-address.md`. It goes online on that date (Indian time).

    ---
    title: Under 60 characters, starts with the words people search
    description: One or two sentences, under 155 characters
    category: YouTube
    ---

    Text. Use ## and ### headings, - lists, 1. lists, | tables |, > tips, **bold** and [links](/tools).

Categories: YouTube, Instagram, AI Video, Creator Income, Podcast, Video Editing, Music, Brand Growth.

Readers live all over the world: use local time, give examples from more than one country, and show US dollars first.
Add `updated: YYYY-MM-DD` when you change an old article.

Quality rules: answer the question in the first lines, check every number on an official page and link it,
never copy text, no invented results or quotes, no two articles on the same question.

More topics since 27 December 2026: Sports, Health, Money, Films, Games, Social Good. Up to five articles a day may
share one date. New topics also need a line in `topics` and `looks` in src/lib/blog.js.

Never: adult or sexual topics, politics, religion against others, terror, war, violence, weapons, drugs, gambling or betting,
hate, celebrity gossip, medical treatment, medicine doses, diets for fast weight loss, stock or crypto tips.
Health and Money: only basics, only with official sources (WHO, CDC, NHS, government sites).

Languages: English is the normal language. For a German article add `language: de` at the top. It then appears at
/de/blog/page-address and on /de/blog, not in the English blog. Use German for title, description, text and address.

Readers: advertisers pay most for visitors from the USA, then Australia, Canada, the UK, New Zealand, Switzerland, Germany,
Austria and Norway (lists differ, checked in December 2026). English articles reach the first group, so give US dollars first and
mention the UK, Canada or Australia where rules differ. German articles are for Germany, Austria and Switzerland.

More languages since 30 December 2026: `language: hi` (Hindi), `ml` (Malayalam), `ta` (Tamil), `te` (Telugu), `kn` (Kannada),
`bn` (Bengali) and `fr` (French). They appear at /hi/blog, /ml/blog and so on. Names and texts are in src/lib/blog-languages.js.
Write them in that language from the start, on questions those readers search for. Never translate an article that is already here.
The page address uses only a-z, 0-9 and hyphens.
