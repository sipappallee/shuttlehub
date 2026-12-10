import Footer from "@/components/Footer";
import Navbar from "@/components/navbar";
import TournamentExplorer from "@/components/TournamentExplorer";
import TournamentHero from "@/components/TournamentHero";

export default function TournamentsPage() {
    return (
        <>
        <main>
            <Navbar />
            <TournamentHero />
            <TournamentExplorer />
            <Footer />
        </main>
        </>
    );
}