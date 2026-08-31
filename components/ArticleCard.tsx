import Image from "next/image";
import Link from "next/link";
import { Calendar } from "lucide-react";
import type { NewsArticle } from "./NewsExplorer";

export default function ArticleCard({
    article,
}: {
    article: NewsArticle;
}) {
    const categoryStyles: Record<string, string> = {
        Athletes: "bg-[#eaf3ec] text-[#3c6e48]",
        Tournament: "bg-[#eef2fb] text-[#3452a3]",
        "Tips & Techniques": "bg-[#fdf1e3] text-[#a8631c]",
    };

    return (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white transition-shadow hover:shadow-md">
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-900">
                <Image
                    src={article.image}
                    alt={article.title}
                    fill
                    className="object-cover"
                />
            </div>

            <div className="p-4">
                <span
                    className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                        categoryStyles[article.category] 
                    }`}>
                    {article.category}
                </span>

                <h3 className="mt-3 line-clamp-2 text-base font-bold leading-snug text-gray-900">
                    {article.title}
                </h3>

                <p className="mt-2 line-clamp-2 text-sm text-gray-500">
                    {article.excerpt}
                </p>

                <div className="mt-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5 text-xs text-gray-400">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>{article.date}</span>
                    </div>

                    <Link href={`/news/${article.id}`} className="shrink-0 text-xs font-medium text-gray-500 transition-colors hover:text-gray-900">
                        Lihat selengkapnya →
                    </Link>
                </div>
            </div>
        </div>
    );
}