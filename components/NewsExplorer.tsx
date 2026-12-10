"use client";

import { useEffect, useState } from "react";
import SearchBar from "./SearchBar";
import ArticleCard from "./ArticleCard";
import Pagination from "./Pagination";
import { kategori, getNews, type NewsArticle } from "@/lib/news-api";

const PAGE_SIZE = 6;

export default function NewsExplorer() {
    const [category, setCategory] = useState("Semua Berita");
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [articles, setArticles] = useState<NewsArticle[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        async function loadNews() {
            try {
                const data = await getNews();

                if (active) {
                    setArticles(data);
                }
            } catch (err) {
                if (active) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Gagal mengambil berita."
                    );
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        loadNews();

        return () => {
            active = false;
        };
    }, []);


    const filteredNews = articles
        .filter((article) => {
            const matchesCategory =
                category === "Semua Berita" ||
                article.category.trim().toLowerCase() ===
                category.trim().toLowerCase();

            const searchText = search.trim().toLowerCase();

            const matchesSearch =
                article.title.toLowerCase().includes(searchText) ||
                article.description.toLowerCase().includes(searchText);

            return matchesCategory && matchesSearch;
        })
        .sort((a, b) => {
            const searchText = search.trim().toLowerCase();

            if (!searchText) return 0;

            return (
                Number(b.title.toLowerCase().startsWith(searchText)) -
                Number(a.title.toLowerCase().startsWith(searchText))
            );
        });

    const totalPages = Math.ceil(filteredNews.length / PAGE_SIZE);
    const currentPage = Math.min(page, Math.max(totalPages, 1));
    const start = (currentPage - 1) * PAGE_SIZE;
    const currentArticles = filteredNews.slice(start, start + PAGE_SIZE);

    return (
        <div className="w-full min-w-0">
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
                        Berita
                    </h1>
                    <p className="mt-2 max-w-xl text-sm text-gray-500">
                        Cerita terbaru, laporan pertandingan, dan penyelaman mendalam dari
                        dunia bulu tangkis profesional.
                    </p>
                </div>

                <SearchBar
                    value={search}
                    onChange={(value) => {
                        setSearch(value);
                        setPage(1);
                    }}
                    placeholder="Telusuri Berita ...."
                    className="w-full sm:w-90"
                />
            </div>

            <div className="mb-8 flex items-center gap-2 overflow-x-auto border-b border-gray-200 pb-4">
                {kategori.map((cat) => (
                    <button
                        key={cat}
                        onClick={() => {
                            setCategory(cat);
                            setPage(1);
                        }}
                        className={`shrink-0 rounded px-3 py-1.5 text-sm transition-colors ${category === cat
                                ? "font-medium text-gray-900 underline"
                                : "text-gray-500 hover:text-gray-900"
                            }`}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            {loading ? (
                <p className="py-20 text-center text-sm text-gray-400">
                    Memuat berita...
                </p>
            ) : error ? (
                <div className="border border-gray-200 bg-white px-4 py-14 text-center">
                    <p className="text-sm font-medium text-gray-700">
                        Berita belum dapat ditampilkan.
                    </p>
                    <p className="mt-1 text-sm text-gray-500">
                        Maaf, terjadi kendala saat mengambil data. Silakan coba beberapa saat lagi.
                    </p>
                </div>
            ) : currentArticles.length === 0 ? (
                <p className="py-20 text-center text-sm text-gray-400">
                    Tidak ada berita yang cocok.
                </p>
            ) : (
                <>
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {currentArticles.map((article) => (
                            <ArticleCard key={article.id} article={article} />
                        ))}
                    </div>

                    {totalPages > 1 && (
                        <div className="mt-10">
                            <Pagination
                                currentPage={currentPage}
                                totalPages={totalPages}
                                onPageChange={setPage}
                            />
                        </div>
                    )}
                </>
            )}
        </div>
    );
}