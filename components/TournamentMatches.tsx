"use client";

import { useEffect, useState } from "react";
import type { TurnamenApi } from "@/lib/turnamen-api";
import MatchCard from "./MatchCard";
import Link from "next/link";
import TournamentPodium, { type PodiumMatch } from "./TournamentPodium";

type Props = {
    tournament: TurnamenApi;
};

type ApiRecord = Record<string, unknown>;

type MatchApi = PodiumMatch & {
    id: number;
    lapangan_id?: ApiRecord | number | null;
    babak?: string;
    tanggal_pertandingan?: string | number;
    waktu_pertandingan?: string;
    status_pertandingan?: string;
    status_publikasi?: string;
    game_pertandingan?: ApiRecord[];
};

export type MatchCardData = {
    id: number;
    tournament: string;
    round: string;
    category: string;
    date: string;
    court: string;
    showScore: boolean;
    status_pertandingan?: string;
    players: {
        name: string;
        countryCode: string;
        sets: number[];
    }[];
};

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";

const categories = [
    "Semua Sektor",
    "Tunggal Putra",
    "Tunggal Putri",
    "Ganda Putra",
    "Ganda Putri",
    "Ganda Campuran",
];

function getRecord(value: unknown): ApiRecord {
    return value && typeof value === "object"
        ? value as ApiRecord
        : {};
}

function getText(value: unknown, fallback = "") {
    return typeof value === "string" || typeof value === "number"
        ? String(value)
        : fallback;
}

function getParticipantName(participants: ApiRecord[] = []) {
    const names = participants.map((participant) => {
        const nestedPlayer = getRecord(participant.pemain);
        const nestedUser = getRecord(participant.player);

        return (
            getText(participant.nama) ||
            getText(participant.nama_pemain) ||
            getText(participant.nama_lengkap) ||
            getText(nestedPlayer.nama) ||
            getText(nestedPlayer.nama_pemain) ||
            getText(nestedUser.nama) ||
            getText(nestedUser.name)
        );
    }).filter(Boolean);

    return names.join(" & ") || "Menunggu peserta";
}

function getDate(value?: string | number) {
    if (!value) return "Tanggal belum ditentukan";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return String(value);
    }

    return date.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

function getDateKey(value?: string | number) {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return String(value);
    }

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function getCourtName(value: unknown) {
    const court = getRecord(value);

    return (
        getText(court.nama_lapangan) ||
        getText(court.nama) ||
        getText(court.name) ||
        "Lapangan belum ditentukan"
    );
}

function getCategory(value: unknown) {
    const kelas = getRecord(value);
    return getText(kelas.sektor) || "Kategori";
}

function getGameScores(games: ApiRecord[] = [], playerNumber: 1 | 2) {
    return games.map((game) => {
        const score = playerNumber === 1
            ? game.skor_peserta1
            : game.skor_peserta2;

        return typeof score === "number" ? score : 0;
    });
}

export default function TournamentMatches({ tournament }: Props) {
    const [matches, setMatches] = useState<MatchApi[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [date, setDate] = useState("All");
    const [podiumCategory, setPodiumCategory] = useState("Semua Sektor");
    const [podiumAge, setPodiumAge] = useState("All");
    const [court, setCourt] = useState("All Courts");

    useEffect(() => {
        const fetchMatches = async () => {
            try {
                setLoading(true);
                setError("");

                const classes = tournament.kelas_turnamen || [];

                if (classes.length === 0) {
                    setMatches([]);
                    return;
                }

                const results = await Promise.all(
                    classes.map(async (kelas) => {
                        const response = await fetch(
                            `${API_URL}/pertandingan?kelas_turnamen_id=${kelas.id}&status_publikasi=published`,
                            { cache: "no-store" }
                        );

                        if (!response.ok) {
                            const errorText = await response.text();

                            console.error("Detail error pertandingan:", {
                                url: response.url,
                                status: response.status,
                                response: errorText,
                            });

                            throw new Error(
                                `Gagal mengambil pertandingan. Status: ${response.status}`
                            );
                        }

                        const result = await response.json();

                        console.log(
                            "Detail pertandingan:",
                            JSON.stringify(result.data, null, 2)
                        );

                        return Array.isArray(result.data)
                            ? result.data as MatchApi[]
                            : [];
                    })
                );

                setMatches(results.flat());
            } catch (err) {
                console.error("Gagal mengambil pertandingan:", err);
                setError("Gagal memuat jadwal pertandingan.");
            } finally {
                setLoading(false);
            }
        };

        fetchMatches();
    }, [tournament.id, tournament.kelas_turnamen]);

    const dates = [
        ...new Set(
            matches
                .map((match) => getDateKey(match.tanggal_pertandingan))
                .filter(Boolean)
        ),
    ].sort();

    const courts = [
        ...new Set(
            matches.map((match) =>
                getCourtName(match.lapangan_id)
            ),
        ),
    ].sort((a, b) => {
        const angkaA = Number(a.match(/\d+/)?.[0] || 0);
        const angkaB = Number(b.match(/\d+/)?.[0] || 0);

        return angkaA - angkaB;
    });

    const podiumAges = [
        ...new Set(
            matches
                .filter((match) => {
                    const sektor = getText(
                        getRecord(match.kelas_turnamen_id).sektor
                    );

                    return (
                        podiumCategory === "Semua Sektor" ||
                        sektor === podiumCategory
                    );
                })
                .map((match) =>
                    getText(
                        getRecord(match.kelas_turnamen_id).kategori_usia
                    )
                )
                .filter(Boolean)
        ),
    ].sort((a, b) =>
        a.localeCompare(b, undefined, { numeric: true })
    );

    const filteredMatches = matches.filter((match) => {
        const matchDate = getDateKey(match.tanggal_pertandingan);
        const matchCourt = getCourtName(match.lapangan_id);

        const dateMatch = date === "All" || matchDate === date;
        const courtMatch =
            court === "All Courts" || matchCourt === court;

        return dateMatch && courtMatch;
    });

    const getCardData = (match: MatchApi): MatchCardData => {
        const kelas = getRecord(match.kelas_turnamen_id);
        const games = match.game_pertandingan || [];

        const showScore =
            match.status_pertandingan === "berlangsung" ||
            match.status_pertandingan === "selesai";

        const waktu = getText(match.waktu_pertandingan);
        const tanggal = getDate(match.tanggal_pertandingan);

        return {
            id: match.id,
            tournament: tournament.nama,
            round: getText(match.babak, "Pertandingan"),
            category: getCategory(kelas),
            date: waktu
                ? `Pukul ${waktu.slice(0, 5)} WIB - ${tanggal}`
                : tanggal,
            status_pertandingan: match.status_pertandingan,
            court: getCourtName(match.lapangan_id),
            showScore,
            players: [
                {
                    name: getParticipantName(match.peserta1),
                    countryCode: "-",
                    sets: getGameScores(games, 1),
                },
                {
                    name: getParticipantName(match.peserta2),
                    countryCode: "-",
                    sets: getGameScores(games, 2),
                },
            ],
        };
    };

    return (
        <div className="mt-6 min-w-0 sm:mt-10">
            <div className="mb-6 flex flex-wrap justify-center gap-2">
                <button
                    onClick={() => setDate("All")}
                    className={`rounded-md border px-4 py-2 text-xs font-medium ${date === "All"
                        ? "border-[#344035] bg-[#344035] text-white"
                        : "border-[#d5ddd7] bg-white text-[#344035]"
                        }`}
                >
                    Semua Tanggal
                </button>

                {dates.map((item) => (
                    <button
                        key={item}
                        onClick={() => setDate(item)}
                        className={`rounded-md border px-4 py-2 text-xs font-medium ${date === item
                            ? "border-[#344035] bg-[#344035] text-white"
                            : "border-[#d5ddd7] bg-white text-[#344035]"
                            }`}
                    >
                        {getDate(item)}
                    </button>
                ))}

                <button
                    onClick={() => setDate("PODIUM")}
                    className={`rounded-md border px-4 py-2 text-xs font-medium ${date === "PODIUM"
                        ? "border-[#344035] bg-[#344035] text-white"
                        : "border-[#d5ddd7] bg-white text-[#344035]"
                        }`}
                >
                    PODIUM
                </button>
            </div>

            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                    <h2 className="text-lg font-bold text-[#111] sm:text-xl">
                        {date === "PODIUM"
                            ? "Tournament Winners"
                            : "Match Schedule"}
                    </h2>

                    <p className="mt-1 truncate text-xs text-gray-500">
                        {tournament.nama}
                    </p>
                </div>

                {date === "PODIUM" ? (
                    <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                        <select
                            value={podiumCategory}
                            onChange={(e) => {
                                setPodiumCategory(e.target.value);
                                setPodiumAge("All");
                            }}
                            className="w-full rounded-md border border-[#d5ddd7] bg-white px-3 py-2 text-xs text-[#344035] sm:w-auto"
                        >
                            {categories.map((item) => (
                                <option key={item} value={item}>
                                    {item === "All"
                                        ? "Semua Sektor"
                                        : item}
                                </option>
                            ))}
                        </select>

                        <select
                            value={podiumAge}
                            onChange={(e) =>
                                setPodiumAge(e.target.value)
                            }
                            className="w-full rounded-md border border-[#d5ddd7] bg-white px-3 py-2 text-xs text-[#344035] sm:w-auto"
                        >
                            <option value="All">Semua Usia</option>

                            {podiumAges.map((item) => (
                                <option key={item} value={item}>
                                    {item}
                                </option>
                            ))}
                        </select>
                    </div>
                ) : (
                    <select
                        value={court}
                        onChange={(e) => setCourt(e.target.value)}
                        className="w-full rounded-md border border-[#d5ddd7] bg-white px-3 py-2 text-xs text-[#344035] sm:w-auto"
                    >
                        <option value="All Courts">Semua Lapangan</option>

                        {courts.map((item) => (
                            <option key={item} value={item}>
                                {item}
                            </option>
                        ))}
                    </select>
                )}
            </div>

            {date === "PODIUM" ? (
                loading ? (
                    <div className="rounded-lg border border-[#d5ddd7] bg-white px-4 py-10 text-center text-sm text-gray-500">
                        Memuat hasil turnamen...
                    </div>
                ) : (
                    <TournamentPodium
                        tournament={tournament}
                        category={podiumCategory}
                        age={podiumAge}
                        matches={matches}
                    />
                )
            ) : loading ? (
                <div className="rounded-lg border border-[#d5ddd7] bg-white px-4 py-10 text-center text-sm text-gray-500">
                    Memuat pertandingan...
                </div>
            ) : error ? (
                <div className="rounded-lg border border-red-200 bg-white px-4 py-10 text-center text-sm text-red-600">
                    {error}
                </div>
            ) : filteredMatches.length === 0 ? (
                <div className="rounded-lg border border-[#d5ddd7] bg-white px-4 py-10 text-center sm:py-12">
                    <h2 className="text-sm font-bold text-[#344035]">
                        NO MATCHES FOUND
                    </h2>

                    <p className="mt-2 text-xs text-gray-500">
                        Belum ada pertandingan yang dipublikasikan admin.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {courts
                        .filter((courtName) =>
                            court === "All Courts" ||
                            courtName === court
                        )
                        .map((courtName) => {
                            const courtMatches = filteredMatches.filter(
                                (match) =>
                                    getCourtName(match.lapangan_id) === courtName
                            );

                            if (courtMatches.length === 0) return null;

                            return (
                                <div key={courtName} className="min-w-0">
                                    <div className="mb-4 rounded-md border border-[#b8cbb9] bg-[#edf5ee] py-2 text-center text-xs font-bold text-[#344035]">
                                        {courtName}
                                    </div>

                                    <div className="space-y-3">
                                        {courtMatches.map((match) => (
                                            <Link
                                                key={match.id}
                                                href={`/tournament/${tournament.slug}/live-score/${match.id}`}
                                                className="block cursor-pointer"
                                            >
                                                <MatchCard
                                                    match={getCardData(match)}
                                                />
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                </div>
            )}
        </div>
    );
}