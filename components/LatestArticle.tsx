import { ArrowRight, Calendar } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const mainArticle = {
    title: "Greysia Polii and Apriyani Rahayu won the 2020 Tokyo Olympics.",
    description: "Congratulate Greysia Polii and Apriyani Rahayu, the Indonesian representative badminton women's doubles pair who won the gold medal at the 2020 Tokyo Olympics!",
    image: "/foto/apirilia.png",
    date: "August 2, 2021",
    link: "/news/1",
    category: "Athletes",
};

const subArticles = [
    {
        title: "World Championship Results: Play 64 Minutes, Jonathan Qualifies to the Top 16",
        image: "/foto/jonathan.png",
        date: "August 2, 2021",
        link: "/news/2",
        category: "Tournament",
    },
    {
        title: "Kevin/Marcus are ready to compete in All England after a one-year absence",
        image: "/foto/minions.png",
        date: "August 2, 2021",
        link: "/news/3",
        category: "Tournament",
    },
];

const categoryStyles: Record<string, string> = {
    Atlit: "bg-[#eaf3ec] text-[#3c6e48]",
    Tournament: "bg-[#eef2fb] text-[#3452a3]",
    "Tips & Techniques": "bg-[#fdf1e3] text-[#a8631c]",
};

export default function LatestArticle() {
    return (
        <section className="mx-auto max-w-7xl px-8 py-8 sm:px-12 lg:px-16">
            <div className="mb-6 flex items-center justify-between border-b border-gray-200 pb-4">
                <h2 className="text-xl font-semibold text-[#1e2923] sm:text-2xl">
                    Latest articles
                </h2>
                <Link href="/news" className="flex items-center gap-1 text-[#427934]">View All <ArrowRight size={14} /></Link>

            </div>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
                <Link
                    href={mainArticle.link}
                    className="group overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-all hover:shadow-md"
                >
                    <div className="relative aspect-[3/2] w-full overflow-hidden bg-gray-100">
                        <Image
                            src={mainArticle.image}
                            alt={mainArticle.title}
                            fill
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                            sizes="(max-width: 1024px) 100vw, 50vw"
                        />
                    </div>
                    <div className="flex flex-col p-6 sm:p-7">
                        <span
                            className={`mb-3 w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                                categoryStyles[mainArticle.category] ?? "bg-[#eaf3ec] text-[#3c6e48]"
                            }`}
                        >
                            {mainArticle.category}
                        </span>
                        <h3 className="line-clamp-2 text-xl font-bold leading-snug text-gray-900 transition-colors group-hover:text-[#3c6e48] sm:text-2xl">
                            {mainArticle.title}
                        </h3>
                        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-gray-500 sm:text-base">
                            {mainArticle.description}
                        </p>
                        <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-4">
                            <div className="flex items-center gap-1.5 text-xs text-gray-400 sm:text-sm">
                                <Calendar className="h-4 w-4" />
                                <time dateTime={mainArticle.date}>{mainArticle.date}</time>
                            </div>
                        </div>
                    </div>
                </Link>
                <div className="flex flex-col gap-6">
                    {subArticles.map((article) => (
                        <Link
                            key={article.title}
                            href={article.link}
                            className="group overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-all hover:shadow-md"
                        >
                            <div className="relative aspect-[2.2/1] w-full overflow-hidden bg-gray-100">
                                <Image
                                    src={article.image}
                                    alt={article.title}
                                    fill
                                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                                    sizes="(max-width: 1024px) 100vw, 50vw"
                                />
                            </div>
                            <div className="p-4">
                                <span
                                    className={`mb-2 inline-block w-fit rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                        categoryStyles[article.category] ?? "bg-[#eaf3ec] text-[#3c6e48]"
                                    }`}
                                >
                                    {article.category}
                                </span>
                                <h3 className="line-clamp-2 text-base font-bold leading-snug text-gray-900 transition-colors group-hover:text-[#3c6e48]">
                                    {article.title}
                                </h3>
                                <div className="mt-2 flex items-center gap-1.5 text-xs text-gray-400">
                                    <Calendar className="h-3.5 w-3.5" />
                                    <time dateTime={article.date}>{article.date}</time>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}