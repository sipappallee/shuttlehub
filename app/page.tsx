import Hero from "@/components/Hero";
import LatestArticle from "@/components/LatestArticle";
import PlayersSpotlight from "@/components/PlayersSpotlight";
import MatchResults from "@/components/matchresults";

export default function HomePage() {
  return (
    <main>
      <Hero />
      <LatestArticle />
      <PlayersSpotlight />
      <MatchResults />
    </main>
  );
}