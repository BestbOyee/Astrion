import { HomeHero } from "@/components/home/HomeHero";
import { JourneySection } from "@/components/home/JourneySection";
import { MissionSection } from "@/components/home/MissionSection";
import { TourSection } from "@/components/home/TourSection";

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <JourneySection />
      <TourSection />
      <MissionSection />
    </>
  );
}
