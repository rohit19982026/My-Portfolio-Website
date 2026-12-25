import Hero from "@/components/Hero";
import Marquee from "@/components/ui/Marquee";
import Experience from "@/components/Experience";
import Credentials from "@/components/Credentials";
import PMIntelligenceDemo from "@/components/PMIntelligenceDemo";
import DeliveryExposure from "@/components/DeliveryExposure";
import Resume from "@/components/Resume";
import Footer from "@/components/Footer";
import { skillMarqueeItems } from "@/lib/content";

// The case studies and the "small agents" (tools built) sections are switched
// off for now. Their components stay in the repo (CaseStudies, ToolsBuilt).
export default function Home() {
  return (
    <>
      <Hero />
      <Marquee items={skillMarqueeItems} variant="lime" tilt />
      <PMIntelligenceDemo />
      <Resume />
      <Experience />
      <Credentials />
      <DeliveryExposure />
      <Footer />
    </>
  );
}
