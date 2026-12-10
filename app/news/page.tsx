import Footer from "@/components/Footer";
import Navbar from "@/components/navbar";
import NewsExplorer from "@/components/NewsExplorer";

export default function NewsPage() {
    return (
        <>
            <Navbar />
            <main className="mx-auto max-w-6xl px-6 py-12 pt-[100px]">
                <NewsExplorer />
            </main>
            <Footer />
        </>
    );
}