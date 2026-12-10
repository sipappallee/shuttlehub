import PlayersHero from "@/components/PlayersHero";
import PlayersExplorer from "@/components/PlayersExplorer";
import Navbar from "@/components/navbar";
import Footer from "@/components/Footer";

export const metadata = {
  title: "Our Players | ShuttleHub",
  description:
    "Kenali para atlet badminton dan para badminton yang tergabung di ShuttleHub.",
};

export default function PlayerPage() {
  return (
    <main>
      <Navbar />

      <PlayersHero />

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <PlayersExplorer />
      </section>

      <Footer />
    </main>
  );
}
