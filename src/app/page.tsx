import Hero from "@/components/Hero";
import Marquee from "@/components/ui/Marquee";
import PMIntelligenceDemo from "@/components/PMIntelligenceDemo";
import Resume from "@/components/Resume";
import Footer from "@/components/Footer";
import { skillMarqueeItems } from "@/lib/content";

// A video resume: intro video, AI projects, resume and GitHub, contact. Short
// enough to watch and scan in under four minutes, so think twice before adding
// a section. The case studies and the "small agents" (tools built) sections
// are switched off for now; their components stay in the repo (CaseStudies,
// ToolsBuilt).
export default function Home() {
  return (
    <>
      <Hero />
      <Marquee items={skillMarqueeItems} variant="lime" tilt />
      <PMIntelligenceDemo />
      <Resume />
      <Footer />
    </>
  );
}
