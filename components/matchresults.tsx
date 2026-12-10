"use client";

import Link from "next/link";
import { ArrowRight, MapPin, CalendarDays, Trophy } from "lucide-react";
import { useEffect, useState } from "react";
import { getTournaments, type TurnamenApi } from "@/lib/turnamen-api";
import MatchCard from "./MatchCard";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";

type PesertaMatch = {
    nama_lengkap?: string;
    nama_panggilan?: string;
};

type PertandinganApi = {
    id: number;
    babak: string;
    status_pertandingan: string;
    tanggal_pertandingan: string;
    waktu_pertandingan: string;
    pemenang_pendaftaran_id: number | null;
    peserta1: PesertaMatch[];
    peserta2: PesertaMatch[];
    kelas_turnamen_id: {
        sektor: string;
    };
    turnamen: {
        nama: string;
    };
    game_pertandingan?: {
        nomor_game: number;
        skor_peserta1: number;
        skor_peserta2: number;
    }[];
};

const statusLabel: Record<string, string> = {
    akan_datang: "Akan Datang",
    pendaftaran: "Pendaftaran Dibuka",
    pendaftaran_ditutup: "Pendaftaran Ditutup",
    berlangsung: "Berlangsung",
    dibatalkan: "Dibatalkan",
    selesai: "Selesai",
};

const statusStyle: Record<string, string> = {
    akan_datang: "bg-[#fff4d8] text-[#a66b13]",
    pendaftaran: "bg-[#e8f4e9] text-[#397044]",
    pendaftaran_ditutup: "bg-[#f0f2f0] text-[#758078]",
    berlangsung: "bg-[#e7f2fa] text-[#39749a]",
    dibatalkan: "bg-[#fff0ee] text-[#b75c50]",
    selesai: "bg-[#f0f2f0] text-[#758078]",
};

function getFotoUrl(foto?: string | null) {
    if (!foto) return "/foto/turnamen.jpg";

    if (foto.startsWith("http")) return foto;

    return `${API_URL.replace(/\/$/, "")}/${foto.replace(/^\//, "")}`;
}

function getMatchDate(match: PertandinganApi) {
    const date = match.tanggal_pertandingan;

    if (!date) return 0;

    const dateValue = date.includes("T")
        ? date
        : `${date}T${match.waktu_pertandingan || "00:00:00"}`;

    return new Date(dateValue).getTime() || 0;
}

function formatDate(date: string) {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

function getParticipantNames(participants: PesertaMatch[]) {
    if (!participants?.length) return "Peserta";

    return participants
        .map((player) => player.nama_panggilan || player.nama_lengkap)
        .filter(Boolean)
        .join(" & ");
}

export default function MatchResults() {
    const [tournaments, setTournaments] = useState<TurnamenApi[]>([]);
    const [matches, setMatches] = useState<PertandinganApi[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchData() {
            try {
                const [tournamentData, matchResponse] = await Promise.all([
                    getTournaments(),
                    fetch(`${API_URL}/pertandingan`, {
                        cache: "no-store",
                    }).then((res) => {
                        if (!res.ok) {
                            throw new Error("Gagal mengambil pertandingan");
                        }
                        return res.json();
                    }),
                ]);

                setTournaments(tournamentData);

                const matchData: PertandinganApi[] =
                    matchResponse.data ?? [];

                const latestMatches = matchData
                    .filter(
                        (match) =>
                            match.status_pertandingan === "selesai"
                    )
                    .sort(
                        (a, b) => getMatchDate(b) - getMatchDate(a)
                    )
                    .slice(0, 2);

                setMatches(latestMatches);
            } catch (error) {
                console.error("Gagal mengambil data:", error);
                setTournaments([]);
                setMatches([]);
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, []);

    const latestTournaments = [...tournaments]
        .sort(
            (a, b) =>
                new Date(b.tanggal_mulai || 0).getTime() -
                new Date(a.tanggal_mulai || 0).getTime()
        )
        .slice(0, 2);

    return (
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.7fr_1fr]">
                <div>
                    <div className="mb-5 flex items-center justify-between border-b border-[#e5ebe6] pb-4">
                        <div>
                            <h2 className="text-xl font-bold tracking-tight text-[#26352c] sm:text-2xl">
                                Hasil Pertandingan
                            </h2>
                        </div>
                    </div>

                    {loading ? (
                        <div className="rounded-xl border border-[#e5ebe6] bg-white py-12 text-center text-sm text-[#89958c]">
                            Memuat hasil pertandingan...
                        </div>
                    ) : matches.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-[#d5e1d5] bg-[#f8faf8] px-5 py-12 text-center">
                            <p className="text-sm font-semibold text-[#344239]">
                                Belum Ada Hasil Pertandingan
                            </p>
                            <p className="mt-1 text-xs text-[#89958a]">
                                Hasil pertandingan akan muncul setelah pertandingan selesai.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            {matches.map((match) => (
                                <MatchCard
                                    key={match.id}
                                    match={{
                                        tournament: match.turnamen?.nama || "Turnamen",
                                        date: formatDate(match.tanggal_pertandingan),
                                        round: match.babak,
                                        category: match.kelas_turnamen_id?.sektor || "-",
                                        status_pertandingan: match.status_pertandingan,
                                        players: [
                                            {
                                                name: getParticipantNames(match.peserta1),
                                                countryCode: "",
                                                sets: match.game_pertandingan
                                                    ?.sort((a, b) => a.nomor_game - b.nomor_game)
                                                    .map((game) => game.skor_peserta1) || [],
                                            },
                                            {
                                                name: getParticipantNames(match.peserta2),
                                                countryCode: "",
                                                sets: match.game_pertandingan
                                                    ?.sort((a, b) => a.nomor_game - b.nomor_game)
                                                    .map((game) => game.skor_peserta2) || [],
                                            },
                                        ],
                                    }}
                                    showScore={match.status_pertandingan === "selesai"}
                                />
                            ))}
                        </div>
                    )}
                </div>

                <div>
                    <div className="mb-5 flex items-center justify-between border-b border-[#e5ebe6] pb-4">
                        <div>
                            <h2 className="text-xl font-bold tracking-tight text-[#26352c] sm:text-2xl">
                                Turnamen
                            </h2>
                        </div>

                        <Link
                            href="/tournament"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#527a56] transition hover:text-[#294d32] sm:text-sm"
                        >
                            Lihat Semua
                            <ArrowRight size={15} />
                        </Link>
                    </div>

                    {loading ? (
                        <div className="py-8 text-center text-xs text-[#89958c]">
                            Memuat turnamen...
                        </div>
                    ) : latestTournaments.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-[#d5e1d5] bg-[#f8faf8] px-4 py-10 text-center">
                            <p className="text-sm font-semibold text-[#344239]">
                                Belum Ada Turnamen
                            </p>
                            <p className="mt-1 text-xs text-[#89958a]">
                                Informasi turnamen akan muncul di sini.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {latestTournaments.map((tournament) => (
                                <Link
                                    key={tournament.id}
                                    href={`/tournament/${tournament.slug}`}
                                    className="group flex gap-3 rounded-xl border border-[#e5ebe6] bg-white p-3 transition hover:border-[#c6d8c7] hover:shadow-sm"
                                >
                                    <div className="h-[76px] w-[88px] shrink-0 overflow-hidden rounded-lg bg-[#edf2eb]">

                                        <img
                                            src={getFotoUrl(tournament.gambar)}
                                            alt={tournament.nama}
                                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                            onError={(e) => {
                                                e.currentTarget.onerror = null;
                                                e.currentTarget.src = "/foto/turnamen.jpg";
                                            }}
                                        />
                                    </div>

                                    <div className="flex min-w-0 flex-1 flex-col justify-center">
                                        <span
                                            className={`mb-2 w-fit rounded-full px-2 py-1 text-[9px] font-semibold ${statusStyle[tournament.status] ||
                                                "bg-gray-100 text-gray-600"
                                                }`}
                                        >
                                            {statusLabel[tournament.status] ||
                                                tournament.status}
                                        </span>

                                        <h3 className="line-clamp-1 text-sm font-semibold text-[#344239] transition group-hover:text-[#527a56]">
                                            {tournament.nama}
                                        </h3>

                                        <p className="mt-1 flex items-center gap-1 text-[11px] text-[#89958c]">
                                            <MapPin size={13} />
                                            <span className="truncate">
                                                {tournament.alamat ||
                                                    tournament.venue ||
                                                    "Lokasi belum tersedia"}
                                            </span>
                                        </p>

                                        <p className="mt-1 text-[10px] text-[#9aa69d]">
                                            {formatDate(tournament.tanggal_mulai)}
                                        </p>
                                    </div>

                                    <div className="flex items-center text-[#a0b1a0] transition group-hover:translate-x-0.5 group-hover:text-[#527a56]">
                                        <ArrowRight size={16} />
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}