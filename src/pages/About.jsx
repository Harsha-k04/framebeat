import { Link } from "react-router-dom"
import SEO from "../components/SEO"

export default function About() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-24">
      <SEO
        title="About Framebeat Labs & Media LLP | Kozhikode, Kerala"
        description="Framebeat Labs & Media LLP is a media, AI and marketing studio in Kozhikode, Kerala. We make videos, run campaigns and build Android games."
        path="/about"
        crumbs={[["About", "/about"]]}
      />

      <h1 className="text-4xl font-semibold tracking-tight">
        About Framebeat Labs & Media LLP
      </h1>
      <p className="mt-6 text-neutral-300 max-w-3xl">
        Framebeat Labs & Media LLP is a modern media, AI, and marketing studio
        helping brands grow through strategic storytelling and scalable content.
      </p>
      <p className="mt-4 text-neutral-400 max-w-3xl">
        We work with brands across India and globally, delivering AI-driven video solutions tailored to each market.
      </p>

      <h2 className="mt-16 text-2xl md:text-3xl">What we do</h2>
      <p className="mt-4 max-w-3xl">
        Our <Link to="/services" className="underline">services</Link> include{" "}
        <Link to="/services/ai-video-production" className="underline">AI video production</Link>,{" "}
        <Link to="/services/brand-video-production" className="underline">brand videos</Link>,{" "}
        <Link to="/services/influencer-marketing" className="underline">influencer marketing</Link>,{" "}
        <Link to="/services/social-media-management" className="underline">social media management</Link> and{" "}
        <Link to="/services/youtube-management" className="underline">YouTube channel management</Link>.
      </p>

      <h2 className="mt-16 text-2xl md:text-3xl">Our games</h2>
      <p className="mt-4 max-w-3xl">
        We also make and publish our own{" "}
        <Link to="/apps" className="underline">Android games</Link>.
      </p>

      <h2 className="mt-16 text-2xl md:text-3xl">Where we are</h2>
      <p className="mt-4 max-w-3xl">
        Our office is in Sky Tower, Mavoor Road Junction, Kozhikode, Kerala.
        See the map and contact form on our{" "}
        <Link to="/contact" className="underline">contact page</Link>.
      </p>
    </div>
  )
}
