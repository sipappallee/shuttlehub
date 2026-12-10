import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import LatestArticle from "@/components/LatestArticle";
import PlayersSpotlight from "@/components/PlayersSpotlight";
import MatchResults from "@/components/matchresults";
import Navbar from "@/components/navbar";

export default function HomePage() {
  return (
    <main>
      <Navbar />
      <Hero />
      <MatchResults />
      <LatestArticle />
      <PlayersSpotlight />
      <Footer />
    </main>
  );
}