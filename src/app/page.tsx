import Hero from "@/components/Hero";
import Work from "@/components/Work";
import PMIntelligenceDemo from "@/components/PMIntelligenceDemo";
import Experience from "@/components/Experience";
import Credentials from "@/components/Credentials";
import Footer from "@/components/Footer";

// Six blocks, in the order a hiring manager asks: who, what came of it, can I
// see it, where, is it verified, how do I reach you. Older sections (case
// studies, tools built, the journey landscape, the lifecycle and stack cards)
// stay in the repo but are off the page.
export default function Home() {
  return (
    <>
      <Hero />
      <Work />
      <PMIntelligenceDemo />
      <Experience />
      <Credentials />
      <Footer />
    </>
  );
}
