import { FeaturedExperience } from "@/components/home/FeaturedExperience";
import { HomeHero } from "@/components/home/HomeHero";
import { MissionSection } from "@/components/home/MissionSection";
import { PlatformMap } from "@/components/home/PlatformMap";

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <FeaturedExperience />
      <PlatformMap />
      <MissionSection />
    </>
  );
}
