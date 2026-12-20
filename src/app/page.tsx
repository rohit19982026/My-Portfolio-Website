import Hero from "@/components/Hero";
import Work from "@/components/Work";
import HowIRun from "@/components/HowIRun";
import PMIntelligenceDemo from "@/components/PMIntelligenceDemo";
import Resume from "@/components/Resume";
import Experience from "@/components/Experience";
import Credentials from "@/components/Credentials";
import DeliveryExposure from "@/components/DeliveryExposure";
import Footer from "@/components/Footer";

// Order: who, what came of it, how, try it, resume, where, credentials, stack,
// contact. Every image and diagram from the earlier page is still here. The
// case studies and tools-built sections stay switched off (components kept).
export default function Home() {
  return (
    <>
      <Hero />
      <Work />
      <HowIRun />
      <PMIntelligenceDemo />
      <Resume />
      <Experience />
      <Credentials />
      <DeliveryExposure />
      <Footer />
    </>
  );
}
