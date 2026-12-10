"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, CalendarDays, Tag, FileText, Eye } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { categoryStyles } from "@/lib/news-api";

type ArtikelDetail = {
    id: number;
    judul: string;
    kategori: string;
    gambar: string;
    tanggal: string;
    status: "Draft" | "Dipublikasikan";
    isi: string;
};

const getCategoryLabel = (kategori: string) => {
    const category = kategori.trim().toLowerCase();

    const labels: Record<string, string> = {
        turnamen: "Turnamen",
        atlet: "Atlet",
        "kiat dan teknik": "Kiat dan Teknik",
    };

    return labels[category] || kategori;
};

export default function DetailArtikelPage() {
    const params = useParams<{ id: string }>();
    const router = useRouter();

    const [article, setArticle] = useState<ArtikelDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const API_URL = process.env.NEXT_PUBLIC_API_URL;

    const categoryStyle =
        categoryStyles[article?.kategori?.trim().toLowerCase() ?? ""] ??
        "bg-[#eaf3ec] text-[#3c6e48]";

    useEffect(() => {
        const fetchArtikel = async () => {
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
                        `Gagal mengambil detail berita (${response.status}).`
                    );
                }

                const result = await response.json();

                const item = result.data?.find(
                    (artikel: { id: number | string }) =>
                        Number(artikel.id) === Number(params.id)
                );

                if (!item) {
                    setArticle(null);
                    return;
                }

                setArticle({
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
                                day: "numeric",
                                month: "long",
                                year: "numeric",
                            }
                        )
                        : "-",
                    status: item.publish_at
                        ? "Dipublikasikan"
                        : "Draft",
                    isi: item.deskripsi || "",
                });
            } catch (err) {
                console.error("Gagal mengambil detail berita:", err);

                setError(
                    err instanceof Error
                        ? err.message
                        : "Terjadi kesalahan."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchArtikel();
    }, [API_URL, params.id]);

    return (
        <AdminLayout title="">
            <div className="mx-auto w-full min-w-0 max-w-7xl space-y-5 overflow-hidden pb-8 sm:space-y-6 sm:pb-10">
                {loading ? (
                    <div className="rounded-xl border border-[#E1E6DC] bg-white px-4 py-16 text-center text-xs text-[#667366] sm:py-20 sm:text-sm">
                        Memuat detail berita...
                    </div>
                ) : error ? (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-center text-xs text-red-600 sm:p-5 sm:text-sm">
                        {error}
                    </div>
                ) : !article ? (
                    <div className="rounded-xl border border-[#E1E6DC] bg-white px-4 py-16 text-center text-xs text-[#667366] sm:py-20 sm:text-sm">
                        Berita tidak ditemukan.
                    </div>
                ) : (
                    <>
                        <div className="space-y-4 sm:space-y-5">
                            <button
                                type="button"
                                onClick={() => router.back()}
                                className="inline-flex items-center gap-2 text-xs font-medium text-[#667366] transition hover:text-[#344F3A] sm:text-sm"
                            >
                                <ArrowLeft size={17} />
                                Kembali
                            </button>

                            <div>
                                <h1 className="text-xl font-bold tracking-tight text-[#293D30] sm:text-2xl">
                                    Detail Berita
                                </h1>

                                <p className="mt-1 text-xs text-[#879187] sm:text-sm">
                                    Informasi dan preview berita ShuttleHub.
                                </p>
                            </div>
                        </div>

                        <div className="grid min-w-0 grid-cols-1 items-start gap-4 sm:gap-6 xl:grid-cols-3">
                            <div className="min-w-0 overflow-hidden rounded-xl border border-[#E1E6DC] bg-white xl:col-span-2">
                                <div className="relative overflow-hidden bg-[#F1F4EF]">
                                    <img
                                        src={article.gambar}
                                        alt={article.judul}
                                        onError={(e) => {
                                            e.currentTarget.src = "/foto/badmin.png";
                                        }}
                                        className="h-[200px] w-full object-cover min-[480px]:h-[260px] sm:h-[380px]"
                                    />
                                </div>

                                <div className="p-4 sm:p-8">
                                    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                                        <span
                                            className={`inline-flex rounded-full px-3 py-1.5 text-[11px] font-semibold sm:text-xs ${categoryStyle}`}
                                        >
                                            {getCategoryLabel(article.kategori)}
                                        </span>

                                        <span className="flex items-center gap-1.5 text-[11px] text-[#879187] sm:text-xs">
                                            <CalendarDays size={14} />
                                            {article.tanggal}
                                        </span>
                                    </div>

                                    <h2 className="mt-4 break-words text-xl font-bold leading-snug tracking-tight text-[#293D30] sm:mt-5 sm:text-3xl">
                                        {article.judul}
                                    </h2>

                                    <div className="my-5 border-t border-[#EDF1EC] sm:my-6" />

                                    <div>
                                        <div className="mb-3 flex items-center gap-2 sm:mb-4">
                                            <FileText
                                                size={18}
                                                className="shrink-0 text-[#426448]"
                                            />

                                            <h3 className="text-sm font-bold text-[#293D30] sm:text-base">
                                                Isi Berita
                                            </h3>
                                        </div>

                                        <div className="break-words whitespace-pre-line text-xs leading-7 text-[#59665A] sm:text-sm sm:leading-8">
                                            {article.isi || "Belum ada isi berita."}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="min-w-0 space-y-4 sm:space-y-5">
                                <section className="rounded-xl border border-[#E1E6DC] bg-white p-4 sm:p-5">
                                    <div className="flex items-center gap-2">
                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EDF3EA]">
                                            <Eye
                                                size={18}
                                                className="text-[#426448]"
                                            />
                                        </div>

                                        <div className="min-w-0">
                                            <h3 className="text-sm font-bold text-[#293D30]">
                                                Status Berita
                                            </h3>

                                            <p className="text-[11px] text-[#879187] sm:text-xs">
                                                Status publikasi saat ini
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-4 rounded-lg bg-[#F7F9F6] p-3 sm:mt-5 sm:p-4">
                                        <span
                                            className={`inline-flex rounded-full px-3 py-1.5 text-[11px] font-semibold sm:text-xs ${
                                                article.status === "Draft"
                                                    ? "bg-[#F3EBDD] text-[#92713B]"
                                                    : "bg-[#E6EFE5] text-[#426448]"
                                            }`}
                                        >
                                            {article.status}
                                        </span>

                                        <p className="mt-3 text-xs leading-6 text-[#667366]">
                                            {article.status === "Draft"
                                                ? "Berita belum ditampilkan kepada pengunjung."
                                                : "Berita sudah dipublikasikan dan dapat dilihat pengunjung."}
                                        </p>
                                    </div>
                                </section>

                                <section className="rounded-xl border border-[#E1E6DC] bg-white p-4 sm:p-5">
                                    <div className="flex items-center gap-2">
                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EDF3EA]">
                                            <FileText
                                                size={18}
                                                className="text-[#426448]"
                                            />
                                        </div>

                                        <div className="min-w-0">
                                            <h3 className="text-sm font-bold text-[#293D30]">
                                                Informasi Berita
                                            </h3>

                                            <p className="text-[11px] text-[#879187] sm:text-xs">
                                                Detail Berita
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-4 space-y-4 sm:mt-5 sm:space-y-5">
                                        <div className="border-t border-[#EDF1EC]" />

                                        <div>
                                            <div className="flex items-center gap-2 text-xs text-[#879187]">
                                                <Tag size={14} />
                                                Kategori
                                            </div>

                                            <div className="mt-2">
                                                <span
                                                    className={`inline-flex rounded-full px-3 py-1.5 text-[11px] font-semibold sm:text-xs ${categoryStyle}`}
                                                >
                                                    {getCategoryLabel(article.kategori)}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="border-t border-[#EDF1EC]" />

                                        <div>
                                            <div className="flex items-center gap-2 text-xs text-[#879187]">
                                                <CalendarDays size={14} />
                                                Tanggal Berita
                                            </div>

                                            <p className="mt-1.5 text-sm font-semibold text-[#293D30]">
                                                {article.tanggal}
                                            </p>
                                        </div>
                                    </div>
                                </section>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </AdminLayout>
    );
}