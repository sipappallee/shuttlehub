import Footer from "@/components/Footer";
import Navbar from "@/components/navbar";
import RankingsExplorer from "@/components/RankingsExplorer";

export default function RankingsPage() {
  return (
    <>
      <main className="pt-[88px]">
        <Navbar />
        <RankingsExplorer />
        <Footer />
      </main>
    </>
  );
}