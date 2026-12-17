import { HomeHero } from "@/components/home/HomeHero";
import { JourneySection } from "@/components/home/JourneySection";
import { MissionSection } from "@/components/home/MissionSection";

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <JourneySection />
      <MissionSection />
    </>
  );
}
