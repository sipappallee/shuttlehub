"use client";

import { useEffect, useState } from "react";
import { Search, CalendarDays, Trash2 } from "lucide-react";
import Link from "next/link";
import { categoryStyles } from "@/lib/news-api";
import Pagination from "@/components/Pagination";

export type Artikel = {
    id: number;
    judul: string;
    kategori: string;
    gambar: string;
    tanggal: string;
    status: "Draft" | "Dipublikasikan";
};

type Props = {
    articles: Artikel[];
    search: string;
    onSearchChange: (value: string) => void;
    filterStatus: string;
    onFilterStatusChange: (value: string) => void;
    onDelete: (id: number) => void;
};

const ITEMS_PER_PAGE = 5;

const statusStyle = {
    Draft: "bg-[#F3EBDD] text-[#92713B]",
    Dipublikasikan: "bg-[#E6EFE5] text-[#426448]",
};

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const getImageUrl = (gambar: string) => {
    if (!gambar) return "/foto/placeholder.jpg";
    if (gambar.startsWith("http")) return gambar;

    return `${API_URL?.replace(/\/$/, "")}/${gambar.replace(/^\//, "")}`;
};

const getCategoryLabel = (kategori: string) => {
    const value = kategori.trim().toLowerCase();

    if (value === "turnamen") return "Turnamen";
    if (value === "atlet") return "Atlet";
    if (value === "kiat dan teknik") return "Kiat dan Teknik";

    return kategori;
};

export default function ArtikelTable({
    articles,
    search,
    onSearchChange,
    filterStatus,
    onFilterStatusChange,
    onDelete,
}: Props) {
    const [currentPage, setCurrentPage] = useState(1);

    const totalPages = Math.ceil(articles.length / ITEMS_PER_PAGE);

    const paginatedArticles = articles.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );

    const startItem =
        articles.length === 0
            ? 0
            : (currentPage - 1) * ITEMS_PER_PAGE + 1;

    const endItem = Math.min(
        currentPage * ITEMS_PER_PAGE,
        articles.length
    );

    useEffect(() => {
        setCurrentPage(1);
    }, [search, filterStatus]);

    useEffect(() => {
        if (totalPages > 0 && currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    const handleDelete = (article: Artikel) => {
        const yakin = window.confirm(
            `Yakin ingin menghapus Artikel "${article.judul}"?`
        );

        if (yakin) onDelete(article.id);
    };

    return (
        <div className="w-full min-w-0 overflow-hidden rounded-xl border border-[#E1E6DC] bg-white">
            <div className="flex flex-col gap-3 border-b border-[#E1E6DC] p-4 sm:p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative w-full sm:max-w-sm">
                    <Search
                        size={17}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-[#879187]"
                    />

                    <input
                        type="text"
                        placeholder="Cari judul berita..."
                        value={search}
                        onChange={(e) => onSearchChange(e.target.value)}
                        className="w-full rounded-lg border border-[#E1E6DC] bg-white py-2.5 pl-10 pr-4 text-sm text-[#293D30] outline-none transition placeholder:text-[#A0AAA0] focus:border-[#426448]"
                    />
                </div>

                <select
                    value={filterStatus}
                    onChange={(e) => onFilterStatusChange(e.target.value)}
                    className="w-full rounded-lg border border-[#E1E6DC] bg-white px-4 py-2.5 text-sm text-[#293D30] outline-none transition focus:border-[#426448] sm:w-auto"
                >
                    <option value="Semua">Semua Status</option>
                    <option value="Draft">Draft</option>
                    <option value="Dipublikasikan">Dipublikasikan</option>
                </select>
            </div>

            <div className="w-full overflow-x-auto">
                <table className="w-full min-w-[750px] text-left">
                    <thead className="bg-[#F7F9F6] text-xs font-semibold uppercase tracking-wide text-[#667366]">
                        <tr>
                            <th className="px-4 py-3 sm:px-5 sm:py-4">Berita</th>
                            <th className="px-4 py-3 sm:px-5 sm:py-4">Kategori</th>
                            <th className="px-4 py-3 sm:px-5 sm:py-4">Tanggal</th>
                            <th className="px-4 py-3 sm:px-5 sm:py-4">Status</th>
                            <th className="px-4 py-3 text-center sm:px-5 sm:py-4">Aksi</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-[#EDF1EC]">
                        {paginatedArticles.length > 0 ? (
                            paginatedArticles.map((article) => (
                                <tr
                                    key={article.id}
                                    className="transition hover:bg-[#FAFBF9]"
                                >
                                    <td className="px-4 py-3 sm:px-5 sm:py-4">
                                        <div className="flex min-w-[220px] items-center gap-3">
                                            <img
                                                src={getImageUrl(article.gambar)}
                                                alt={article.judul}
                                                onError={(e) => {
                                                    e.currentTarget.src = "/foto/badmin.png";
                                                }}
                                                className="h-12 w-16 shrink-0 rounded-lg border border-[#E1E6DC] object-cover sm:h-14 sm:w-20"
                                            />

                                            <p className="max-w-[220px] text-xs font-semibold text-[#293D30] sm:text-sm">
                                                {article.judul}
                                            </p>
                                        </div>
                                    </td>

                                    <td className="px-4 py-3 sm:px-5 sm:py-4">
                                        <span
                                            className={`inline-flex max-w-[140px] truncate rounded-full px-2.5 py-1.5 text-[11px] font-semibold sm:px-3 sm:text-xs ${categoryStyles[
                                                article.kategori.trim().toLowerCase()
                                            ] ?? "bg-[#eaf3ec] text-[#3c6e48]"
                                                }`}
                                        >
                                            {getCategoryLabel(article.kategori)}
                                        </span>
                                    </td>

                                    <td className="px-4 py-3 sm:px-5 sm:py-4">
                                        <div className="flex items-center gap-2 whitespace-nowrap text-xs text-[#667366] sm:text-sm">
                                            <CalendarDays size={14} />
                                            {article.tanggal}
                                        </div>
                                    </td>

                                    <td className="px-4 py-3 sm:px-5 sm:py-4">
                                        <span
                                            className={`whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11px] font-semibold sm:px-3 sm:text-xs ${statusStyle[article.status]}`}
                                        >
                                            {article.status}
                                        </span>
                                    </td>

                                    <td className="px-4 py-3 sm:px-5 sm:py-4">
                                        <div className="flex items-center justify-center gap-1.5 sm:gap-2">
                                            <Link
                                                href={`/admin/artikel/${article.id}`}
                                                className="whitespace-nowrap rounded-lg border border-[#E1E6DC] px-2.5 py-2 text-[11px] font-semibold text-[#426448] transition hover:bg-[#F3F6F1] sm:px-3 sm:text-xs"
                                            >
                                                Detail
                                            </Link>

                                            <Link
                                                href={`/admin/artikel/${article.id}/edit`}
                                                className="whitespace-nowrap rounded-lg bg-[#426448] px-2.5 py-2 text-[11px] font-semibold text-white transition hover:bg-[#526B53] sm:px-3 sm:text-xs"
                                            >
                                                Edit
                                            </Link>

                                            <button
                                                type="button"
                                                onClick={() => handleDelete(article)}
                                                className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-[#F0D6D3] px-2.5 py-2 text-[11px] font-semibold text-[#B64B43] transition hover:bg-[#FFF5F4] sm:px-3 sm:text-xs"
                                            >
                                                <Trash2 size={13} />
                                                Hapus
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td
                                    colSpan={5}
                                    className="px-4 py-12 text-center text-sm text-[#879187] sm:px-5"
                                >
                                    Berita tidak ditemukan.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <div className="flex flex-col gap-4 border-t border-[#E1E6DC] px-4 py-4 sm:px-5">
                <div className="flex justify-center">
                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={setCurrentPage}
                    />
                </div>
            </div>
        </div>
    );
}