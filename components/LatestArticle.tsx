import { ArrowRight, Calendar } from "lucide-react";
import Link from "next/link";
import { getNews } from "@/lib/news-api";
import { categoryStyles } from "@/lib/news-api";

export default async function LatestArticle() {
    let featured;

    try {
        const articles = await getNews();
        featured = articles.slice(0, 3);
    } catch (error) {
        console.error("Gagal mengambil berita terbaru:", error);
        return null;
    }

    if (featured.length === 0) return null;

    const [mainArticle, ...subArticles] = featured;

    return (
        <section className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
                    <div className="mb-5 flex items-center justify-between gap-3 border-b border-[#E5EBE5] pb-4">
                        <div>
                            <h2 className="text-xl font-bold tracking-tight text-[#26372C] sm:text-2xl">
                                Berita Terbaru
                            </h2>
                        </div>

                        <Link
                            href="/matches"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#47734D] transition hover:text-[#294D32] sm:text-sm"
                        >
                            Lihat Semua
                            <ArrowRight size={15} />
                        </Link>
                    </div>

            <div className="grid grid-cols-1 items-stretch gap-4 sm:gap-5 lg:grid-cols-[1.25fr_1fr] lg:gap-6">
                <Link href={`/news/${mainArticle.slug}`} className="group flex h-full flex-col overflow-hidden rounded-lg border border-gray-200 bg-white transition-shadow hover:shadow-md">
                    <div className="relative aspect-[1.6/1] w-full shrink-0 overflow-hidden bg-gray-100">
                        <img
                            src={mainArticle.image}
                            alt={mainArticle.title}
                            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />                    </div>

                    <div className="p-5">
                        <span
                            className={`mb-4 inline-flex w-fit rounded-full px-2 py-0.5 text-[10px] font-semibold
                                ${categoryStyles[mainArticle.category] ??
                                "bg-[#eaf3ec] text-[#3c6e48]"
                                }`}
                        >
                            {mainArticle.category}
                        </span>

                        <h3 className="mt-2 line-clamp-2 text-lg font-bold leading-snug text-gray-900 transition-colors group-hover:text-[#3c6e48] sm:text-xl">
                            {mainArticle.title}
                        </h3>

                        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-gray-500">
                            {mainArticle.description}
                        </p>

                        <div className="mt-3 flex items-center gap-1.5 text-xs text-gray-400">
                            <Calendar className="h-3.5 w-3.5" />
                            <time dateTime={mainArticle.date}>
                                {mainArticle.date}
                            </time>
                        </div>
                    </div>
                </Link>

                <div className="flex flex-col gap-4">
                    {subArticles.map((article) => (
                        <Link key={article.id} href={`/news/${article.slug}`} className="group overflow-hidden rounded-lg border border-gray-200 bg-white transition-shadow hover:shadow-md">
                            <div className="relative aspect-[2.4/1] w-full overflow-hidden bg-gray-100">
                                <img
                                    src={article.image}
                                    alt={article.title}
                                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                />                            </div>

                            <div className="p-3.5">
                                <span
                                    className={`inline-block rounded-full px-2 py-0.5 text-[9px] font-semibold ${categoryStyles[article.category] ??
                                        "bg-[#eaf3ec] text-[#3c6e48]"
                                        }`}>
                                    {article.category}
                                </span>

                                <h3 className="mt-1.5 line-clamp-2 text-sm font-bold leading-snug text-gray-900 transition-colors group-hover:text-[#3c6e48]">
                                    {article.title}
                                </h3>

                                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-gray-500">
                                    {article.description}
                                </p>

                                <div className="mt-2 flex items-center gap-1 text-[10px] text-gray-400">
                                    <Calendar className="h-3 w-3" />
                                    <time dateTime={article.date}>
                                        {article.date}
                                    </time>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}