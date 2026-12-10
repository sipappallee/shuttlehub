import { notFound } from "next/navigation";
import { getTournamentBySlug } from "@/lib/turnamen-api";
import TournamentDetailHero from "@/components/TournamentDetailHero";
import TournamentTabs from "@/components/TournamentTabs";
import Navbar from "@/components/navbar";
import Footer from "@/components/Footer";

type Props = {
    params: Promise<{ slug: string }>;
};

export default async function TournamentDetailPage({ params }: Props) {
    const { slug } = await params;
    const tournament = await getTournamentBySlug(slug);

    if (!tournament) {
        notFound();
    }

    return (
        <main>
            <Navbar />
            <TournamentDetailHero tournament={tournament} />
            <TournamentTabs tournament={tournament} />
            <Footer />
        </main>
    );
}