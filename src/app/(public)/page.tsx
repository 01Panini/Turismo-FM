import HeroSection from "@/components/sections/HeroSection";
import FeaturedStoriesSection from "@/components/sections/FeaturedStoriesSection";
import RadioProgramsSection from "@/components/sections/RadioProgramsSection";
import HostsSection from "@/components/sections/HostsSection";
import SponsorsSection from "@/components/sections/SponsorsSection";
import CallToActionSection from "@/components/sections/CallToActionSection";
import { getPrograms, getHosts, getSponsors, getNewsByCategory } from '@/lib/services/data';

export const revalidate = 60; // Revalida a cada 60 segundos (ISR)

export default async function Home() {
  const [regionalNews, worldNews, programs, hosts, sponsors] = await Promise.all([
    getNewsByCategory('REGIONAL', 4),
    getNewsByCategory(['BRASIL', 'MUNDO'], 4),
    getPrograms(),
    getHosts(),
    getSponsors(),
  ]);

  return (
    <div className="bg-background min-h-screen text-foreground overflow-x-hidden">
      <div className="pb-24">
        <HeroSection heroImageUrl={hosts[0]?.avatar ?? null} hosts={hosts} />
        <FeaturedStoriesSection news={regionalNews} title="Destaques na Região." subtitle="Notícias Locais" moreHref="/noticias?aba=goias" />
        {worldNews.length > 0 && (
          <FeaturedStoriesSection
            news={worldNews}
            title="Brasil e mundo em foco."
            subtitle="Atualidades"
          />
        )}
        <RadioProgramsSection programs={programs} />
        <HostsSection hosts={hosts} />
        <SponsorsSection sponsors={sponsors} />
        <CallToActionSection />
      </div>
    </div>
  );
}
