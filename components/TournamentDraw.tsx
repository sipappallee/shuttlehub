"use client";

import { useEffect, useState } from "react";
import { Trophy } from "lucide-react";
import type { TurnamenApi } from "@/lib/turnamen-api";

type Props = {
    tournament: TurnamenApi;
    category: string;
    ageCategory: string;
};

type PesertaDraw = {
    pendaftaran_id: number;
    nama_tampil: string;
};

type DrawApi = {
    id: number;
    status: "draft" | "published";
    kelas_turnamen_id: number;
    peserta: PesertaDraw[];
};

type PesertaPertandingan = {
    nama_lengkap: string;
    nama_panggilan: string;
    urutan_pemain: number;
};

type PertandinganApi = {
    id: number;
    babak: string;
    nomor_pertandingan: number;
    status_pertandingan: string;
    peserta1_pendaftaran_id: number | null;
    peserta2_pendaftaran_id: number | null;
    pemenang_pendaftaran_id: number | null;
    peserta1: PesertaPertandingan[];
    peserta2: PesertaPertandingan[];
    game_pertandingan: {
        skor_peserta1: number;
        skor_peserta2: number;
    }[];
};

type Match = {
    id: number;
    nomor: number;
    player1: string;
    player2: string;
    peserta1Id: number | null;
    peserta2Id: number | null;
    winnerId: number | null;
    score1: number[];
    score2: number[];
    loser1?: boolean;
    loser2?: boolean;
    isBye?: boolean;
};

type Round = {
    name: string;
    matches: Match[];
};

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";

const roundOrder = [
    "Round of 128",
    "Round of 64",
    "Round of 32",
    "Round of 16",
    "Quarter Final",
    "Semifinal",
    "Semi Final",
    "Final",
];

function getNumber(value: unknown): number | null {
    if (value === null || value === undefined || value === "") {
        return null;
    }

    const number = Number(value);
    return Number.isNaN(number) ? null : number;
}

function getBracketSize(total: number) {
    let size = 2;

    while (size < total) {
        size *= 2;
    }

    return size;
}

function getParticipantName(peserta: PesertaPertandingan[]) {
    if (!peserta || peserta.length === 0) {
        return "TBD";
    }

    return [...peserta]
        .sort((a, b) => a.urutan_pemain - b.urutan_pemain)
        .map((item) => item.nama_panggilan || item.nama_lengkap)
        .join(" & ");
}

function getScore(
    games: PertandinganApi["game_pertandingan"],
    key: "skor_peserta1" | "skor_peserta2"
) {
    return (games || []).map((game) => {
        const value = Number(game[key]);
        return Number.isNaN(value) ? 0 : value;
    });
}

function getRoundIndex(name: string) {
    const index = roundOrder.findIndex(
        (item) => item.toLowerCase() === name.toLowerCase()
    );

    return index === -1 ? 99 : index;
}

function getDrawName(peserta: PesertaDraw) {
    return peserta.nama_tampil || `Peserta #${peserta.pendaftaran_id}`;
}

function createByeMatches(
    peserta: PesertaDraw[],
    matches: Match[]
): Match[] {
    const bracketSize = getBracketSize(peserta.length);

    if (bracketSize !== 8 || peserta.length <= 4) {
        return matches;
    }

    const pesertaBertanding = new Set<number>();

    matches.forEach((match) => {
        if (match.peserta1Id !== null) {
            pesertaBertanding.add(match.peserta1Id);
        }

        if (match.peserta2Id !== null) {
            pesertaBertanding.add(match.peserta2Id);
        }
    });

    const pesertaBye = peserta.filter(
        (item) =>
            !pesertaBertanding.has(Number(item.pendaftaran_id))
    );

    const nomorTerpakai = new Set(
        matches.map((match) => match.nomor)
    );

    const hasil = [...matches];

    for (let i = 1; i <= bracketSize / 2; i++) {
        if (hasil.length >= bracketSize / 2) break;
        if (nomorTerpakai.has(i)) continue;

        const peserta = pesertaBye.shift();

        if (!peserta) break;

        const pesertaId = Number(peserta.pendaftaran_id);

        hasil.push({
            id: -i,
            nomor: i,
            player1: getDrawName(peserta),
            player2: "BYE",
            peserta1Id: pesertaId,
            peserta2Id: null,
            winnerId: pesertaId,
            score1: [],
            score2: [],
            isBye: true,
        });

        nomorTerpakai.add(i);
    }

    return hasil.sort((a, b) => a.nomor - b.nomor);
}

function EmptyMessage({ message }: { message: string }) {
    return (
        <div className="px-4 py-12 text-center">
            <p className="text-sm text-gray-500">
                {message}
            </p>
        </div>
    );
}

function PlayerName({
    name,
    score,
    isLoser = false,
    isChampion = false,
}: {
    name: string;
    score: number[];
    isLoser?: boolean;
    isChampion?: boolean;
}) {
    const isPlaceholder =
        name === "BYE" || name.startsWith("Pemenang Match");

    if (isPlaceholder) {
        return (
            <div className="flex items-center justify-between gap-3 bg-[#F4F6F3] px-3 py-3">
                <span className="min-w-0 flex-1 truncate text-xs font-medium italic text-gray-400">
                    {name}
                </span>
            </div>
        );
    }

    return (
        <div
            className={`flex items-center justify-between gap-3 px-3 py-3 ${
                isLoser
                    ? "bg-gray-50"
                    : isChampion
                        ? "bg-[#F0F8E9]"
                        : "bg-white"
            }`}
        >
            <div className="flex min-w-0 flex-1 items-center gap-2">
                {isChampion && (
                    <Trophy
                        size={16}
                        className="shrink-0 text-[#D6A62E]"
                    />
                )}

                <span
                    className={`min-w-0 flex-1 truncate text-sm font-medium ${
                        isLoser
                            ? "text-gray-400"
                            : isChampion
                                ? "text-[#456B32]"
                                : "text-[#344F3D]"
                    }`}
                >
                    {name}
                </span>
            </div>

            <div className="flex shrink-0 items-center gap-2">
                {score.length > 0 && (
                    <div className="flex gap-2 text-xs font-semibold text-[#344F3D]">
                        {score.map((item, index) => (
                            <span key={index}>{item}</span>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default function TournamentDraw({
    tournament,
    category,
    ageCategory,
}: Props) {
    const kelasTerpilih = tournament.kelas_turnamen.find(
        (kelas) =>
            kelas.sektor === category &&
            kelas.kategori_usia === ageCategory
    );

    const kelasId = kelasTerpilih?.id;

    const [draw, setDraw] = useState<DrawApi | null>(null);
    const [matches, setMatches] = useState<PertandinganApi[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [drawBelumTersedia, setDrawBelumTersedia] = useState(false);

    useEffect(() => {
        if (!kelasId) {
            setLoading(false);
            setDraw(null);
            setMatches([]);
            setError("");
            setDrawBelumTersedia(false);
            return;
        }

        const fetchDraw = async () => {
            try {
                setLoading(true);
                setError("");
                setDraw(null);
                setMatches([]);
                setDrawBelumTersedia(false);

                const drawResponse = await fetch(
                    `${API_URL}/draw/${kelasId}`,
                    { cache: "no-store" }
                );

                if (drawResponse.status === 404) {
                    setDrawBelumTersedia(true);
                    return;
                }

                if (!drawResponse.ok) {
                    throw new Error("Gagal mengambil data Draw.");
                }

                const drawResult = await drawResponse.json();
                const drawData = drawResult.data as DrawApi | null;

                if (!drawData) {
                    setDrawBelumTersedia(true);
                    return;
                }

                setDraw(drawData);

                if (drawData.status !== "published") {
                    return;
                }

                const matchResponse = await fetch(
                    `${API_URL}/pertandingan?kelas_turnamen_id=${kelasId}`,
                    { cache: "no-store" }
                );

                if (!matchResponse.ok) {
                    throw new Error(
                        `Gagal mengambil pertandingan. Status: ${matchResponse.status}`
                    );
                }

                const matchResult = await matchResponse.json();

                setMatches(
                    Array.isArray(matchResult.data)
                        ? matchResult.data
                        : []
                );
            } catch (err) {
                console.error("Error mengambil Draw:", err);

                setError(
                    err instanceof Error
                        ? err.message
                        : "Gagal memuat Draw."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchDraw();
    }, [kelasId]);

    const rounds: Round[] = matches.reduce<Round[]>(
        (result, item) => {
            const roundName = item.babak || "Babak";

            let round = result.find(
                (round) => round.name === roundName
            );

            if (!round) {
                round = {
                    name: roundName,
                    matches: [],
                };

                result.push(round);
            }

            const peserta1Id = getNumber(
                item.peserta1_pendaftaran_id
            );

            const peserta2Id = getNumber(
                item.peserta2_pendaftaran_id
            );

            const winnerId = getNumber(
                item.pemenang_pendaftaran_id
            );

            const games = item.game_pertandingan || [];

            const loser1 =
                item.status_pertandingan === "selesai" &&
                winnerId !== null &&
                peserta1Id !== winnerId;

            const loser2 =
                item.status_pertandingan === "selesai" &&
                winnerId !== null &&
                peserta2Id !== winnerId;

            round.matches.push({
                id: item.id,
                nomor: item.nomor_pertandingan,
                player1: getParticipantName(item.peserta1 || []),
                player2: getParticipantName(item.peserta2 || []),
                peserta1Id,
                peserta2Id,
                winnerId,
                score1: getScore(games, "skor_peserta1"),
                score2: getScore(games, "skor_peserta2"),
                loser1,
                loser2,
            });

            return result;
        },
        []
    );

    if (
        draw?.status === "published" &&
        draw.peserta?.length >= 2
    ) {
        let quarterFinal = rounds.find(
            (round) =>
                round.name.toLowerCase() === "quarter final"
        );

        if (
            getBracketSize(draw.peserta.length) === 8 &&
            draw.peserta.length > 4
        ) {
            if (!quarterFinal) {
                quarterFinal = {
                    name: "Quarter Final",
                    matches: [],
                };

                rounds.push(quarterFinal);
            }

            quarterFinal.matches = createByeMatches(
                draw.peserta,
                quarterFinal.matches
            );
        }
    }

    rounds.sort(
        (a, b) =>
            getRoundIndex(a.name) - getRoundIndex(b.name)
    );

    rounds.forEach((round) => {
        round.matches.sort(
            (a, b) => a.nomor - b.nomor
        );
    });

    const finalMatch = rounds
        .filter((round) => round.name.toLowerCase() === "final")
        .flatMap((round) => round.matches)
        .find(
            (match) =>
                match.winnerId !== null &&
                (match.loser1 || match.loser2)
        );

    const juara1Id = finalMatch?.winnerId ?? null;

    return (
        <div className="mt-6 overflow-hidden rounded-2xl border border-[#E2EAE2] bg-white shadow-sm sm:mt-8">
            <div className="flex flex-col justify-between gap-3 border-b border-[#E8EEE8] p-6 sm:flex-row sm:items-center">
                <div>
                    <h2 className="font-semibold text-[#263D30]">
                        Bagan Pertandingan
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        {category} - {ageCategory}
                    </p>
                </div>

                {draw?.status === "published" && (
                    <span className="w-fit rounded-full bg-green-50 px-3 py-1.5 text-xs font-medium text-green-700">
                        Draw tersedia
                    </span>
                )}
            </div>

            {!kelasTerpilih ? (
                <EmptyMessage message="Kelas turnamen tidak ditemukan." />
            ) : loading ? (
                <EmptyMessage message="Memuat bagan turnamen..." />
            ) : error ? (
                <EmptyMessage message={error} />
            ) : drawBelumTersedia ? (
                <EmptyMessage message="Draw belum tersedia." />
            ) : !draw || draw.status !== "published" ? (
                <EmptyMessage message="Bagan belum dipublikasikan oleh admin." />
            ) : rounds.length === 0 ? (
                <EmptyMessage message="Draw sudah dipublikasikan, tetapi pertandingan belum tersedia." />
            ) : (
                <div className="overflow-x-auto p-6">
                    <div className="mb-5 text-sm text-gray-500">
                        Total {draw.peserta?.length || 0} pendaftaran
                    </div>

                    <div className="flex min-w-[950px] items-stretch gap-8">
                        {rounds.map((round) => (
                            <div
                                key={round.name}
                                className="flex w-[280px] shrink-0 flex-col"
                            >
                                <div className="mb-5 flex items-center justify-between">
                                    <h3 className="font-semibold text-[#263D30]">
                                        {round.name}
                                    </h3>

                                    <span className="text-xs text-gray-400">
                                        {round.matches.length} Match
                                    </span>
                                </div>

                                <div className="flex flex-1 flex-col justify-around gap-6">
                                    {round.matches.map((match) => (
                                        <div
                                            key={match.id}
                                            className="overflow-hidden rounded-xl border border-[#DDE7DD] bg-white shadow-sm"
                                        >
                                            <div className="flex items-center justify-between border-b border-[#EDF1ED] bg-[#F7FAF7] px-3 py-2">
                                                <span className="text-xs font-semibold text-[#344F3D]">
                                                    MATCH {String(match.nomor).padStart(2, "0")}
                                                </span>

                                                <span className="text-[11px] text-gray-400">
                                                    {round.name}
                                                </span>
                                            </div>

                                            <PlayerName
                                                name={match.player1}
                                                score={match.score1}
                                                isLoser={match.loser1}
                                                isChampion={
                                                    round.name.toLowerCase() === "final" &&
                                                    juara1Id !== null &&
                                                    match.peserta1Id === juara1Id
                                                }
                                            />

                                            <div className="border-t border-[#EDF1ED]">
                                                <PlayerName
                                                    name={match.player2}
                                                    score={match.score2}
                                                    isLoser={match.loser2}
                                                    isChampion={
                                                        round.name.toLowerCase() === "final" &&
                                                        juara1Id !== null &&
                                                        match.peserta2Id === juara1Id
                                                    }
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}