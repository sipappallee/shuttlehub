import Link from "next/link";
import { ArrowRight, Calendar } from "lucide-react";
import { categoryStyles } from "@/lib/news-api";
import { NewsArticle } from "@/lib/news-api";

export default function ArticleCard({ article }: { article: NewsArticle }) {
    console.log("URL GAMBAR ARTIKEL:", article.image);
    return (
        <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition-shadow hover:shadow-md">
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-900 sm:aspect-[16/10] lg:aspect-[4/3]">
                <img
                    src={article.image}
                    alt={article.title}
                    className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                />            
            </div>

            <div className="flex flex-1 flex-col p-3 sm:p-4">
                <span
                    className={`inline-flex w-fit rounded-full px-2 py-0.5 text-[10px] font-semibold
                        ${categoryStyles[article.category] ??
                        "bg-[#eaf3ec] text-[#3c6e48]"
                        }`}
                >
                    {article.category}
                </span>

                <h3 className="mt-3 line-clamp-2 break-words text-sm font-bold leading-snug text-gray-900 sm:text-base">
                    {article.title}
                </h3>

                <p className="mt-2 line-clamp-2 break-words text-xs leading-5 text-gray-500 sm:text-sm">
                    {article.description}
                </p>

                <div className="mt-auto flex flex-col gap-3 pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-1.5 text-[10px] text-gray-400 sm:text-xs">
                        <Calendar className="h-3.5 w-3.5 shrink-0" />
                        <span className="break-words">{article.date}</span>
                    </div>

                    <Link href={`/news/${article.slug}`} className="inline-flex w-fit max-w-full items-center gap-1.5 text-xs font-medium text-gray-500 transition-colors hover:text-gray-900 sm:shrink-0">
                        <span>Lihat selengkapnya</span> <ArrowRight size={14} className="shrink-0" />
                    </Link>
                </div>
            </div>
        </article>
    );
}
