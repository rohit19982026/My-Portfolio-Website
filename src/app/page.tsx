import Hero from "@/components/Hero";
import Work from "@/components/Work";
import HowIRun from "@/components/HowIRun";
import PMIntelligenceDemo from "@/components/PMIntelligenceDemo";
import Resume from "@/components/Resume";
import Experience from "@/components/Experience";
import Credentials from "@/components/Credentials";
import DeliveryExposure from "@/components/DeliveryExposure";
import Footer from "@/components/Footer";

// Order follows a hiring manager's questions: who is this, what came of their
// work, where have they worked, how do they run a program, can I see it,
// what are they certified in, what do they know, how do I reach them.
// Every image and diagram from the earlier page is still here.
export default function Home() {
  return (
    <>
      <Hero />
      <Work />
      <Experience />
      <HowIRun />
      <PMIntelligenceDemo />
      <Credentials />
      <DeliveryExposure />
      <Resume />
      <Footer />
    </>
  );
}
