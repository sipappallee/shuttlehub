"use client";

import { useEffect, useMemo, useState } from "react";
import { Radio, Trophy, Eye, Search } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import LiveScoreTable from "@/components/admin/live-score/LivescoreTable";
import Pagination from "@/components/Pagination";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";

const PAGE_SIZE = 8;

type ApiPeserta = {
    nama_lengkap?: string;
    nama?: string;
    nama_panggilan?: string;
};

type ApiPertandingan = {
    id: number;
    babak: string;
    nomor_pertandingan: number;
    status_pertandingan: string;
    status_publikasi: "draft" | "published";
    kelas_turnamen_id?: {
        sektor: string;
        kategori_usia: string;
    };
    lapangan_id?: {
        nama_lapangan: string;
    };
    turnamen?: {
        nama: string;
    };
    peserta1?: ApiPeserta[];
    peserta2?: ApiPeserta[];
    penugasan_wasit?: {
        nama: string;
        peran: string;
    }[];
    game_pertandingan?: {
        skor_peserta1: number;
        skor_peserta2: number;
    }[];
};

type LiveMatch = {
    id: number;
    turnamen: string;
    sektor: string;
    babak: string;
    pemain1: string;
    pemain2: string;
    court: string;
    wasit: string;
    skor1: number;
    skor2: number;
    status: "Berlangsung" | "Terjadwal" | "Selesai";
    publik: boolean;
};

function getNamaPeserta(peserta?: ApiPeserta[]) {
    if (!peserta?.length) return "Menunggu peserta";

    return peserta
        .map((item) =>
            item.nama_lengkap || item.nama_panggilan || item.nama || ""
        )
        .filter(Boolean)
        .join(" & ") || "Menunggu peserta";
}

function getStatus(status: string): LiveMatch["status"] {
    if (status === "berlangsung") return "Berlangsung";
    if (status === "selesai") return "Selesai";
    return "Terjadwal";
}

function mapPertandingan(item: ApiPertandingan): LiveMatch {
    const wasitUtama = item.penugasan_wasit?.find(
        (wasit) => wasit.peran === "wasit_utama"
    );

    const games = item.game_pertandingan || [];

    return {
        id: item.id,
        turnamen: item.turnamen?.nama || "Turnamen",
        sektor: item.kelas_turnamen_id?.sektor || "-",
        babak: item.babak || "-",
        pemain1: getNamaPeserta(item.peserta1),
        pemain2: getNamaPeserta(item.peserta2),
        court: item.lapangan_id?.nama_lapangan || "Belum ditentukan",
        wasit: wasitUtama?.nama || "Belum ditentukan",
        skor1: games.reduce(
            (total, game) =>
                total + (game.skor_peserta1 > game.skor_peserta2 ? 1 : 0),
            0
        ),
        skor2: games.reduce(
            (total, game) =>
                total + (game.skor_peserta2 > game.skor_peserta1 ? 1 : 0),
            0
        ),
        status: getStatus(item.status_pertandingan),
        publik: item.status_publikasi === "published",
    };
}

export default function LiveScorePage() {
    const [matches, setMatches] = useState<LiveMatch[]>([]);
    const [search, setSearch] = useState("");
    const [filterStatus, setFilterStatus] = useState("Semua Status");
    const [filterTurnamen, setFilterTurnamen] = useState("Semua Turnamen");
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [savingId, setSavingId] = useState<number | null>(null);

    useEffect(() => {
        const fetchMatches = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await fetch(`${API_URL}/pertandingan`, {
                    cache: "no-store",
                });

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(
                        result.message || "Gagal mengambil pertandingan."
                    );
                }

                const data: ApiPertandingan[] = result.data || [];

                setMatches(data.map(mapPertandingan));
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Terjadi kesalahan."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchMatches();
    }, []);

    const daftarTurnamen = useMemo(() => {
        return [...new Set(matches.map((match) => match.turnamen))].sort();
    }, [matches]);

    const statistics = [
        {
            label: "Total Pertandingan",
            value: matches.length,
            description: "Seluruh pertandingan",
            Icon: Trophy,
            iconColor: "bg-[#E6EFE5] text-[#426448]",
        },
        {
            label: "Sedang Berlangsung",
            value: matches.filter(
                (m) => m.status === "Berlangsung"
            ).length,
            description: "Pertandingan live",
            Icon: Radio,
            iconColor: "bg-[#F3EBDD] text-[#92713B]",
        },
        {
            label: "Tampil ke Publik",
            value: matches.filter((m) => m.publik).length,
            description: "Live score dipublikasikan",
            Icon: Eye,
            iconColor: "bg-[#E8ECE5] text-[#526B53]",
        },
    ];

    const filteredMatches = useMemo(() => {
        const keyword = search.toLowerCase();

        return matches.filter((match) => {
            const cocokSearch =
                match.turnamen.toLowerCase().includes(keyword) ||
                match.pemain1.toLowerCase().includes(keyword) ||
                match.pemain2.toLowerCase().includes(keyword);

            const cocokStatus =
                filterStatus === "Semua Status" ||
                match.status === filterStatus;

            const cocokTurnamen =
                filterTurnamen === "Semua Turnamen" ||
                match.turnamen === filterTurnamen;

            return cocokSearch && cocokStatus && cocokTurnamen;
        });
    }, [matches, search, filterStatus, filterTurnamen]);

    useEffect(() => {
        setCurrentPage(1);
    }, [search, filterStatus, filterTurnamen]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredMatches.length / PAGE_SIZE)
    );

    const paginatedMatches = filteredMatches.slice(
        (currentPage - 1) * PAGE_SIZE,
        currentPage * PAGE_SIZE
    );

    const togglePublik = async (id: number) => {
        const match = matches.find((item) => item.id === id);
        if (!match) return;

        const statusPublikasi = match.publik ? "draft" : "published";

        try {
            setSavingId(id);

            const response = await fetch(`${API_URL}/pertandingan/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    status_publikasi: statusPublikasi,
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Gagal mengubah publikasi."
                );
            }

            setMatches((prev) =>
                prev.map((item) =>
                    item.id === id
                        ? {
                            ...item,
                            publik: statusPublikasi === "published",
                        }
                        : item
                )
            );
        } catch (err) {
            alert(
                err instanceof Error
                    ? err.message
                    : "Gagal mengubah publikasi."
            );
        } finally {
            setSavingId(null);
        }
    };

    return (
        <AdminLayout title="Live Score">
            <div className="mx-auto w-full min-w-0 max-w-7xl space-y-6 overflow-hidden pb-6 sm:space-y-8 sm:pb-10">
                <header className="px-1">
                    <h1 className="text-xl font-semibold tracking-tight text-[#293d30] sm:text-2xl">
                        Live Score
                    </h1>

                    <p className="mt-1 text-xs leading-relaxed text-[#667366] sm:text-sm">
                        Pantau pertandingan dan atur tampilan skor untuk publik.
                    </p>
                </header>

                <section className="min-w-0">
                    <div className="mb-3 sm:mb-4">
                        <h2 className="text-sm font-semibold text-[#293d30] sm:text-base">
                            Ringkasan Live Score
                        </h2>

                        <p className="mt-1 text-xs leading-relaxed text-[#667366] sm:text-sm">
                            Gambaran pertandingan dan publikasi live score.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
                        {statistics.map((item) => {
                            const Icon = item.Icon;

                            return (
                                <div
                                    key={item.label}
                                    className="min-w-0 rounded-xl border border-[#e1e6dc] bg-white p-3.5 transition-shadow hover:shadow-sm sm:p-5"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <p className="min-w-0 text-xs font-medium leading-relaxed text-[#667366] sm:text-sm">
                                            {item.label}
                                        </p>

                                        <div
                                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:h-10 sm:w-10 sm:rounded-xl ${item.iconColor}`}
                                        >
                                            <Icon
                                                size={17}
                                                strokeWidth={1.8}
                                                className="sm:hidden"
                                            />

                                            <Icon
                                                size={19}
                                                strokeWidth={1.8}
                                                className="hidden sm:block"
                                            />
                                        </div>
                                    </div>

                                    <p className="mt-3 break-words text-xl font-bold text-[#293d30] sm:mt-4 sm:text-2xl">
                                        {loading ? "0" : item.value.toLocaleString("id-ID")}
                                    </p>

                                    <p className="mt-1 text-[10px] leading-relaxed text-[#9aa397] sm:text-xs">
                                        {item.description}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </section>

                <section className="min-w-0 space-y-3 sm:space-y-4">
                    <div>
                        <h2 className="text-sm font-semibold text-[#293d30] sm:text-base">
                            Daftar Live Score
                        </h2>

                        <p className="mt-1 text-xs text-[#667366] sm:text-sm">
                            Kelola dan pantau status publikasi pertandingan.
                        </p>
                    </div>

                    <div className="w-full min-w-0 overflow-hidden rounded-xl border border-[#e1e6dc] bg-white">
                        <div className="flex min-w-0 flex-col gap-3 border-b border-[#e1e6dc] p-3 sm:p-4 lg:flex-row lg:items-center lg:justify-between">
                            <div className="relative w-full min-w-0 lg:max-w-xs">
                                <Search
                                    size={17}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#899389]"
                                />

                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari turnamen atau pemain..."
                                    className="w-full min-w-0 rounded-lg border border-[#e1e6dc] bg-white py-2.5 pl-10 pr-4 text-xs text-[#293d30] outline-none transition placeholder:text-[#9aa399] focus:border-[#426448] focus:ring-2 focus:ring-[#426448]/10 sm:text-sm"
                                />
                            </div>

                            <div className="grid w-full min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:w-auto lg:flex lg:shrink-0">
                                <select
                                    value={filterTurnamen}
                                    onChange={(e) =>
                                        setFilterTurnamen(e.target.value)
                                    }
                                    className="w-full min-w-0 rounded-lg border border-[#e1e6dc] bg-white px-3 py-2.5 text-xs text-[#526153] outline-none transition focus:border-[#426448] focus:ring-2 focus:ring-[#426448]/10 sm:w-full sm:text-sm lg:w-52"
                                >
                                    <option value="Semua Turnamen">
                                        Semua Turnamen
                                    </option>

                                    {daftarTurnamen.map((turnamen) => (
                                        <option
                                            key={turnamen}
                                            value={turnamen}
                                        >
                                            {turnamen}
                                        </option>
                                    ))}
                                </select>

                                <select
                                    value={filterStatus}
                                    onChange={(e) =>
                                        setFilterStatus(e.target.value)
                                    }
                                    className="w-full min-w-0 rounded-lg border border-[#e1e6dc] bg-white px-3 py-2.5 text-xs text-[#526153] outline-none transition focus:border-[#426448] focus:ring-2 focus:ring-[#426448]/10 sm:w-full sm:text-sm lg:w-44"
                                >
                                    <option>Semua Status</option>
                                    <option>Berlangsung</option>
                                    <option>Terjadwal</option>
                                    <option>Selesai</option>
                                </select>
                            </div>
                        </div>

                        {loading ? (
                            <div className="px-4 py-10 text-center sm:px-5 sm:py-12">
                                <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-[#dce6da] border-t-[#426448]" />

                                <p className="text-xs text-[#667366] sm:text-sm">
                                    Memuat pertandingan...
                                </p>
                            </div>
                        ) : error ? (
                            <p className="px-4 py-10 text-center text-xs text-red-500 sm:px-5 sm:py-12 sm:text-sm">
                                {error}
                            </p>
                        ) : (
                            <>
                                <div className="w-full min-w-0">
                                    <LiveScoreTable matches={paginatedMatches} />
                                </div>

                                <div className="flex justify-center border-t border-[#e1e6dc] px-3 py-4 sm:px-4">
                                    <Pagination
                                        currentPage={currentPage}
                                        totalPages={totalPages}
                                        onPageChange={setCurrentPage}
                                    />
                                </div>
                            </>
                        )}

                        {savingId !== null && (
                            <p className="border-t border-[#e1e6dc] px-4 py-3 text-xs text-[#667366] sm:px-5">
                                Menyimpan perubahan publikasi...
                            </p>
                        )}
                    </div>
                </section>
            </div>
        </AdminLayout>
    );
}