import Hero from "@/components/Hero";
import Work from "@/components/Work";
import PMIntelligenceDemo from "@/components/PMIntelligenceDemo";
import HowIRun from "@/components/HowIRun";
import Background from "@/components/Background";
import Footer from "@/components/Footer";

// Visitors come from LinkedIn or the resume, so the page leads with what those
// can't show: what he takes off your plate, a dashboard to try, and how he
// runs a program. Career history is one short section near the end.
// Taken off the page but still in the repo, ready to bring back: Marquee,
// Experience, Credentials ("My journey"), DeliveryExposure, Resume,
// ValueSnapshot (with ProgramLifecycle), AiCover, ToolsPanel and ChapterSpine.
export default function Home() {
  return (
    <>
      <Hero />
      <Work />
      <PMIntelligenceDemo />
      <HowIRun />
      <Background />
      <Footer />
    </>
  );
}
