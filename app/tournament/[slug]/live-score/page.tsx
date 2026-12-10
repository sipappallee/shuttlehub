
import { notFound } from "next/navigation";
import { getTournamentBySlug } from "@/lib/turnamen-api";
import TournamentLiveScore from "@/components/TournamentLiveScore";
import TournamentDetailHero from "@/components/TournamentDetailHero";
import TournamentTabs from "@/components/TournamentTabs";
import Navbar from "@/components/navbar";
import Footer from "@/components/Footer";

type Props = {
    params: Promise<{
        slug: string;
    }>;
};

export default async function LiveScorePage({ params }: Props) {
    const { slug } = await params;

    let tournament;

    try {
        tournament = await getTournamentBySlug(slug);
    } catch {
        notFound();
    }

    return (
        <main>
            <Navbar />

            <TournamentDetailHero tournament={tournament} />

            <TournamentTabs
                tournament={tournament}
                liveScore
            />

            <TournamentLiveScore tournament={tournament} />

            <Footer />
        </main>
    );
}