import Hero from "@/components/Hero";
import Marquee from "@/components/ui/Marquee";
import Work from "@/components/Work";
import HowIRun from "@/components/HowIRun";
import PMIntelligenceDemo from "@/components/PMIntelligenceDemo";
import Resume from "@/components/Resume";
import Experience from "@/components/Experience";
import Credentials from "@/components/Credentials";
import DeliveryExposure from "@/components/DeliveryExposure";
import Footer from "@/components/Footer";
import { skillMarqueeItems } from "@/lib/content";

// Order follows a hiring manager's questions: who is this, what came of their
// work, where have they worked, can I see it working, how do they run a
// program, what are they certified in, what do they know, how do I reach them.
// The demo sits before the method: proof first, then the detail behind it.
// Every image and diagram from the earlier page is still here.
export default function Home() {
  return (
    <>
      <Hero />
      <Marquee items={skillMarqueeItems} variant="lime" tilt />
      <Work />
      <Experience />
      <PMIntelligenceDemo />
      <HowIRun />
      <Credentials />
      <DeliveryExposure />
      <Resume />
      <Footer />
    </>
  );
}
