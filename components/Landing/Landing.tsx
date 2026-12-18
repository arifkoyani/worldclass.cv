import Hero from "@/components/Landing/Hero/Hero";
import Features from "@/components/Landing/Features/Features";
import HowItWorks from "@/components/Landing/HowItWorks/HowItWorks";
import Faq from "@/components/Landing/Faq/Faq";

export function Landing() {
  return (
    <div className="bg-[#FFFFFF]">
      <Hero />
      <Features />
      <HowItWorks />
      <Faq />
    </div>
  );
}

export default Landing;
