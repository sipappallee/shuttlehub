import { notFound } from "next/navigation";
import Breadcrumb from "@/components/Breadcrumb";
import ArticleCard from "@/components/ArticleCard";
import { categoryStyles } from "@/lib/news-api";
import { getNews, getNewsBySlug } from "@/lib/news-api";
import { Calendar } from "lucide-react";
import Navbar from "@/components/navbar";
import Footer from "@/components/Footer";

type Props = {
    params: Promise<{ slug: string }>;
};

export default async function NewsDetailPage({ params }: Props) {
    const { slug } = await params;

    const article = await getNewsBySlug(slug);

    if (!article) notFound();

    const allArticles = await getNews().catch(() => []);

    const related = allArticles
        .filter(
            (item) =>
                String(item.id) !== String(article.id) &&
                item.category === article.category
        )
        .slice(0, 3);

    return (
        <>
            <Navbar />
            <main className="mx-auto max-w-5xl px-6 py-10 pt-[150px]">
                <Breadcrumb
                    label="Berita"
                    href="/news"
                    current={article.title}
                    color="text-gray-900"
                />

                <span
                    className={`mb-4 inline-block rounded-full px-3 py-1 text-xs font-semibold ${categoryStyles[article.category] ??
                        "bg-[#eaf3ec] text-[#3c6e48]"
                        }`}
                >
                    {article.category}
                </span>

                <h1 className="text-3xl font-bold text-gray-900 md:text-4xl">
                    {article.title}
                </h1>

                <p className="mt-4 flex items-center gap-2 text-sm text-gray-400">
                    <Calendar size={14} />
                    {article.date}
                </p>

                <div className="relative mt-6 aspect-[16/9] w-full overflow-hidden rounded-xl bg-gray-100">
                    <img
                        src={article.image}
                        alt={article.title}
                        className="absolute inset-0 h-full w-full object-cover"
                        loading="eager"
                    />
                </div>

                <div className="mt-8 space-y-4 text-sm leading-relaxed text-gray-700">
                    {article.content.map((paragraph, index) => (
                        <p key={index}>{paragraph}</p>
                    ))}
                </div>

                {related.length > 0 && (
                    <section className="mt-14 border-t border-gray-200 pt-8">
                        <h2 className="mb-5 text-lg font-bold text-gray-900">
                            Berita Terkait
                        </h2>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                            {related.map((item) => (
                                <ArticleCard
                                    key={item.id}
                                    article={item}
                                />
                            ))}
                        </div>
                    </section>
                )}
            </main>

            <Footer />
        </>
    );
}
