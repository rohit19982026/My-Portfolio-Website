import Hero from "@/components/Hero";
import Work from "@/components/Work";
import PMIntelligenceDemo from "@/components/PMIntelligenceDemo";
import HowIRun from "@/components/HowIRun";
import WhoIHelp from "@/components/WhoIHelp";
import Background from "@/components/Background";
import Footer from "@/components/Footer";

// Visitors come from LinkedIn or the resume, so the page leads with what those
// can't show: problems he has handled, a dashboard to try, and what working
// with him is like week by week. Career history is one short section near the end.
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
      <WhoIHelp />
      <Background />
      <Footer />
    </>
  );
}
