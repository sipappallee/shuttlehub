"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import ArticleCard from "./ArticleCard";
import Pagination from "./Pagination";

export type NewsArticle = {
    id: string;
    title: string;
    excerpt: string;
    date: string;
    image: string;
    category: string;
};

const categories = [
    "All News",
    "Tournament",
    "Athletes",
    "Tips & Techniques",
];

const PAGE_SIZE = 6;

const newsData: NewsArticle[] = [
    {
        id: "news-1",
        title: "Indonesia Open 2026: What to Expect This Season",
        excerpt: "Everything you need to know about the upcoming Indonesia Open and the players expected to compete.",
        date: "Mar 01, 2026",
        image: "/foto/image.png",
        category: "Tournament",
    },
    {
        id: "news-2",
        title: "Mental Fatigue on the World Tour: A Growing Concern",
        excerpt: "Top badminton players are speaking about the mental challenges of a busy competition schedule.",
        date: "Mar 02, 2026",
        image: "/foto/news/berita 1.jpg",
        category: "Athletes",
    },
    {
        id: "news-3",
        title: "5 Footwork Drills Every Beginner Should Master",
        excerpt: "Improve your movement around the badminton court with these simple and effective drills.",
        date: "Mar 03, 2026",
        image: "/foto/news/berita 3.jpg",
        category: "Tips & Techniques",
    },
    {
        id: "news-4",
        title: "All England Championship Returns This Season",
        excerpt: "The world's best badminton players are preparing for another exciting edition of the tournament.",
        date: "Mar 04, 2026",
        image: "/foto/news/berita 2.jpg",
        category: "Tournament",
    },
    {
        id: "news-5",
        title: "Young Players to Watch in 2026",
        excerpt: "A new generation of badminton athletes continues to make an impact on the international stage.",
        date: "Mar 05, 2026",
        image: "/foto/news/berita 5.jpg",
        category: "Athletes",
    },
    {
        id: "news-6",
        title: "How to Improve Your Badminton Smash",
        excerpt: "Simple techniques that can help improve the power, timing, and accuracy of your smash.",
        date: "Mar 06, 2026",
        image: "/foto/news/berita.jpg",
        category: "Tips & Techniques",
    },
    {
        id: "news-7",
        title: "World Tour Finals: Players Prepare for a Big Week",
        excerpt: "The season's biggest names are preparing to compete for one of badminton's major titles.",
        date: "Mar 07, 2026",
        image: "/foto/news/berita 8.jpg",
        category: "Tournament",
    },
    {
        id: "news-8",
        title: "Inside the Training Routine of Professional Players",
        excerpt: "A closer look at how elite athletes prepare physically and mentally for competition.",
        date: "Mar 08, 2026",
        image: "/foto/news/berita 9.jpg",
        category: "Athletes",
    },
    {
        id: "news-10",
        title: "Indonesia Masters Announces Tournament Schedule",
        excerpt: "The tournament schedule has been released as players prepare for another competitive season.",
        date: "Mar 10, 2026",
        image: "/foto/news/berita 10.jpg",
        category: "Tournament",
    },
    {
        id: "news-11",
        title: "Athletes Focus on Recovery Between Tournaments",
        excerpt: "Recovery has become an important part of maintaining performance throughout a long season.",
        date: "Mar 11, 2026",
        image: "/foto/news/berita 11.jpg",
        category: "Athletes",
    },
    {
        id: "news-12",
        title: "Why Good Footwork Matters in Badminton",
        excerpt: "Strong footwork can help players move faster, save energy, and reach difficult shots.",
        date: "Mar 12, 2026",
        image: "/foto/news/berita 12.jpg",
        category: "Tips & Techniques",
    },
    {
        id: "news-13",
        title: "Mastering the Backhand Clear: A Step-by-Step Guide",
        excerpt: "Learn the proper grip, wrist snap, and body positioning to execute powerful backhand clears effortlessly.",
        date: "Mar 15, 2026",
        image: "/foto/news/berita 13.jpg",
        category: "Tips & Techniques",
    },
    {
        id: "news-14",
        title: "Viktor Axelsen's Training Routine: Insights from the World No. 1",
        excerpt: "A deep dive into the daily drills, physical conditioning, and discipline of one of badminton's greatest icons.",
        date: "Mar 18, 2026",
        image: "/foto/news/berita 14.jpg",
        category: "Athletes",
    },
];

export default function NewsExplorer() {
    const [category, setCategory] = useState("All News");
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);

    const filteredNews = newsData
        .filter((article) =>
            (category === "All News" || article.category === category) &&
            article.title.toLowerCase().includes(search.toLowerCase())
        )
        .sort((a, b) => {
            const searchText = search.toLowerCase();

            return (
                Number(b.title.toLowerCase().startsWith(searchText)) -
                Number(a.title.toLowerCase().startsWith(searchText))
            );
        });

    const totalPages = Math.ceil(filteredNews.length / PAGE_SIZE);
    const start = (page - 1) * PAGE_SIZE;

    const currentArticles = filteredNews.slice(
        start,
        start + PAGE_SIZE
    );

    return (
        <div>
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <h1 className="text-4xl font-bold text-gray-900">
                        News
                    </h1>

                    <p className="mt-2 max-w-xl text-sm text-gray-500">
                        The latest stories, match reports, and deep dives from the
                        world of professional badminton.
                    </p>
                </div>

                <div className="relative w-full sm:w-90">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                    <input
                        type="text"
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setPage(1);
                        }}
                        placeholder="Search News"
                        className="w-full rounded-full border border-gray-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-gray-400"
                    />
                </div>
            </div>

            <div className="mb-8 flex items-center gap-2 border-b border-gray-200 pb-4">
                {categories.map((cat) => (
                    <button
                        key={cat}
                        onClick={() => {
                            setCategory(cat);
                            setPage(1);
                        }}
                        className={`rounded px-3 py-1.5 text-sm transition-colors ${category === cat
                            ? "underline font-medium text-gray-900"
                            : "text-gray-500 hover:text-gray-900"
                            }`}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            {currentArticles.length === 0 ? (
                <p className="py-20 text-center text-sm text-gray-400">
                    Tidak ada berita yang cocok.
                </p>
            ) : (
                <>
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {currentArticles.map((article) => (
                            <ArticleCard
                                key={article.id}
                                article={article}
                            />
                        ))}
                    </div>

                    <div className="mt-10">
                        <Pagination
                            currentPage={page}
                            totalPages={totalPages}
                            onPageChange={setPage}
                        />
                    </div>
                </>
            )}
        </div>
    );
}