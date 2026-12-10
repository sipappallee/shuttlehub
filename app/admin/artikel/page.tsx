"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, FileText, Send, FileEdit } from "lucide-react";
import Link from "next/link";
import AdminLayout from "@/components/admin/AdminLayout";
import ArtikelTable, { Artikel } from "@/components/admin/artikel/ArtikelTable";

type BackendArtikel = {
    id: number;
    judul: string;
    kategori: string;
    gambar?: string | null;
    publish_at?: string | null;
};

function StatCard({
    label,
    value,
    description,
    icon: Icon,
    iconColor,
    loading,
    error,
}: {
    label: string;
    value: number;
    description: string;
    icon: React.ElementType;
    iconColor: string;
    loading?: boolean;
    error?: boolean;
}) {
    return (
        <div className="min-w-0 rounded-xl border border-[#e1e6dc] bg-white p-4 transition hover:border-[#c9d6c6] sm:p-5">
            <div className="flex items-center justify-between gap-3">
                <p className="min-w-0 text-xs font-medium text-[#667366] sm:text-sm">
                    {label}
                </p>

                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg sm:h-10 sm:w-10 ${iconColor}`}>
                    <Icon size={19} strokeWidth={1.8} />
                </div>
            </div>

            <p className="mt-3 text-2xl font-semibold tracking-tight text-[#293d30] sm:mt-4 sm:text-3xl">
                {loading ? "0" : error ? "—" : value.toLocaleString("id-ID")}
            </p>

            <p className="mt-1 text-[11px] text-[#667366] sm:text-xs">
                {error ? "Data belum tersedia" : description}
            </p>
        </div>
    );
}

export default function ArticlesPage() {
    const [articles, setArticles] = useState<Artikel[]>([]);
    const [search, setSearch] = useState("");
    const [filterStatus, setFilterStatus] = useState("Semua");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const API_URL = process.env.NEXT_PUBLIC_API_URL;

    useEffect(() => {
        const fetchArticles = async () => {
            try {
                if (!API_URL) {
                    throw new Error("URL API belum dikonfigurasi.");
                }

                const token = localStorage.getItem("token_admin");

                if (!token) {
                    throw new Error(
                        "Token tidak ditemukan. Silakan login kembali."
                    );
                }

                const response = await fetch(`${API_URL}/admin/articles`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                    cache: "no-store",
                });

                if (!response.ok) {
                    throw new Error(
                        `Gagal mengambil berita (${response.status}).`
                    );
                }

                const result = await response.json();

                const mappedArticles: Artikel[] = (
                    result.data as BackendArtikel[]
                ).map((item) => ({
                    id: Number(item.id),
                    judul: item.judul,
                    kategori: item.kategori,
                    gambar: item.gambar
                        ? `${API_URL.replace(/\/$/, "")}${item.gambar.startsWith("/") ? "" : "/"}${item.gambar}`
                        : "/foto/badmin.png",
                    tanggal: item.publish_at
                        ? new Date(item.publish_at).toLocaleDateString(
                            "id-ID",
                            {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                            }
                        )
                        : "-",
                    status: item.publish_at
                        ? "Dipublikasikan"
                        : "Draft",
                }));

                setArticles(mappedArticles);
            } catch (err) {
                console.error("Gagal mengambil berita:", err);

                setError(
                    err instanceof Error
                        ? err.message
                        : "Terjadi kesalahan."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchArticles();
    }, [API_URL]);

    const filteredArticles = useMemo(() => {
        return articles.filter((article) => {
            const matchSearch = article.judul
                .toLowerCase()
                .includes(search.toLowerCase());

            const matchStatus =
                filterStatus === "Semua" ||
                article.status === filterStatus;

            return matchSearch && matchStatus;
        });
    }, [articles, search, filterStatus]);

    const handleDelete = async (id: number) => {
        const confirmed = window.confirm(
            "Yakin ingin menghapus berita ini?"
        );

        if (!confirmed) return;

        try {
            if (!API_URL) {
                throw new Error("URL API belum dikonfigurasi.");
            }

            const token = localStorage.getItem("token_admin");

            if (!token) {
                throw new Error(
                    "Token tidak ditemukan. Silakan login kembali."
                );
            }

            const response = await fetch(`${API_URL}/articles/${id}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!response.ok) {
                throw new Error(
                    `Gagal menghapus berita (${response.status}).`
                );
            }

            setArticles((prev) =>
                prev.filter((article) => article.id !== id)
            );

            alert("Berita berhasil dihapus.");
        } catch (err) {
            console.error("Gagal menghapus berita:", err);

            alert(
                err instanceof Error
                    ? err.message
                    : "Terjadi kesalahan saat menghapus berita."
            );
        }
    };

    const statistics = [
        {
            label: "Total Berita",
            value: articles.length,
            description: "Seluruh berita",
            icon: FileText,
            iconColor: "bg-[#E6EFE5] text-[#426448]",
        },
        {
            label: "Dipublikasikan",
            value: articles.filter(
                (article) => article.status === "Dipublikasikan"
            ).length,
            description: "Berita yang sudah terbit",
            icon: Send,
            iconColor: "bg-[#E8EDF5] text-[#45658F]",
        },
        {
            label: "Draft",
            value: articles.filter(
                (article) => article.status === "Draft"
            ).length,
            description: "Berita belum diterbitkan",
            icon: FileEdit,
            iconColor: "bg-[#F3EBDD] text-[#92713B]",
        },
    ];

    return (
        <AdminLayout title="Kelola Berita">
            <div className="mx-auto w-full min-w-0 max-w-7xl space-y-6 overflow-hidden pb-8 sm:space-y-8 sm:pb-10">
                <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div className="min-w-0">
                        <h1 className="text-xl font-semibold tracking-tight text-[#293d30] sm:text-2xl">
                            Kelola Berita
                        </h1>

                        <p className="mt-1 text-xs leading-relaxed text-[#667366] sm:text-sm">
                            Kelola berita dan informasi seputar badminton.
                        </p>
                    </div>

                    <Link
                        href="/admin/artikel/tambah"
                        className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-[#426448] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#526b53] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#426448] sm:w-auto sm:py-2.5"
                    >
                        <Plus size={16} />
                        Tambah Berita
                    </Link>
                </header>

                <section className="space-y-4">
                    <div>
                        <h2 className="text-sm font-semibold text-[#293d30] sm:text-base">
                            Ringkasan Berita
                        </h2>

                        <p className="mt-1 text-xs text-[#667366] sm:text-sm">
                            Gambaran status seluruh berita.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-3 sm:gap-4">
                        {statistics.map((item) => (
                            <StatCard
                                key={item.label}
                                {...item}
                                loading={loading}
                                error={!!error}
                            />
                        ))}
                    </div>
                </section>

                <section className="min-w-0">
                    {loading ? (
                        <div className="rounded-xl border border-[#e1e6dc] bg-white px-4 py-12 text-center text-xs text-[#667366] sm:text-sm">
                            Memuat data berita...
                        </div>
                    ) : error ? (
                        <div className="rounded-xl border border-[#e1e6dc] bg-white px-4 py-10 text-center sm:px-5 sm:py-12">
                            <p className="text-sm font-medium text-[#293d30] sm:text-base">
                                Berita belum dapat ditampilkan.
                            </p>

                            <p className="mt-1 text-xs leading-relaxed text-[#667366] sm:text-sm">
                                Maaf, terjadi kendala saat mengambil data.
                                Silakan coba beberapa saat lagi.
                            </p>
                        </div>
                    ) : (
                        <ArtikelTable
                            articles={filteredArticles}
                            search={search}
                            onSearchChange={setSearch}
                            filterStatus={filterStatus}
                            onFilterStatusChange={setFilterStatus}
                            onDelete={handleDelete}
                        />
                    )}
                </section>
            </div>
        </AdminLayout>
    );
}