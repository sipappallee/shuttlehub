"use client";

import { Trophy } from "lucide-react";

export type PesertaDraw = {
    id: number;
    pendaftaran_id: number;
    kode_pendaftaran: string;
    kelas_turnamen_id: number;
    sektor: string;
    kategori_usia: string;
    nama_tampil: string;
    jumlah_pemain: number;
    peserta: {
        id: number;
        player_id: number;
        nama: string;
        nama_panggilan: string;
        gambar_diri: string;
        rank: number;
        point: number;
        urutan_pemain: number;
    }[];
};

export type DataPertandingan = {
    id: number;
    babak: string;
    nomor_pertandingan: number;
    status_pertandingan: string;
    peserta1_pendaftaran_id: number | null;
    peserta2_pendaftaran_id: number | null;
    pemenang_pendaftaran_id: number | null;
    next_match_id: number | null;
    kelas_turnamen_id: number | { id: number };
};

type Match = {
    id: number;
    player1: string;
    player2: string;
    loser1?: boolean;
    loser2?: boolean;
    champion1?: boolean;
    champion2?: boolean;
};

type Round = {
    title: string;
    matches: Match[];
};

type DrawBracketProps = {
    kategori: string;
    usia: string;
    drawGenerated: boolean;
    peserta?: PesertaDraw[];
    pertandingan?: DataPertandingan[];
};

const roundTitles: Record<number, string> = {
    64: "Round of 64",
    32: "Round of 32",
    16: "Round of 16",
    8: "Quarter Final",
    4: "Semifinal",
    2: "Final",
};

function getBracketSize(total: number) {
    let size = 2;

    while (size < total) {
        size *= 2;
    }

    return size;
}

function generateRounds(peserta: PesertaDraw[]): Round[] {
    if (peserta.length < 2) return [];

    const bracketSize = getBracketSize(peserta.length);
    const byeCount = bracketSize - peserta.length;
    const totalFirstMatches = bracketSize / 2;

    const rounds: Round[] = [];
    let matchId = 1;
    let currentSize = bracketSize;
    let pesertaIndex = 0;
    let advancing: string[] = [];

    const firstMatches: Match[] = [];

    for (let i = 0; i < totalFirstMatches; i++) {
        const player1 = peserta[pesertaIndex++].nama_tampil;
        let player2: string;

        if (i < byeCount) {
            player2 = "BYE";
            advancing.push(player1);
        } else {
            player2 = peserta[pesertaIndex++].nama_tampil;

            advancing.push(
                `Pemenang Match ${String(matchId).padStart(2, "0")}`
            );
        }

        firstMatches.push({
            id: matchId++,
            player1,
            player2,
        });
    }

    rounds.push({
        title: roundTitles[currentSize] || `Round of ${currentSize}`,
        matches: firstMatches,
    });

    currentSize /= 2;

    while (advancing.length > 1) {
        const matches: Match[] = [];
        const nextAdvancing: string[] = [];

        for (let i = 0; i < advancing.length; i += 2) {
            const match: Match = {
                id: matchId++,
                player1: advancing[i],
                player2: advancing[i + 1],
            };

            matches.push(match);

            nextAdvancing.push(
                `Pemenang Match ${String(match.id).padStart(2, "0")}`
            );
        }

        rounds.push({
            title: roundTitles[currentSize] || `Round of ${currentSize}`,
            matches,
        });

        advancing = nextAdvancing;
        currentSize /= 2;
    }

    return rounds;
}

function updateRounds(
    rounds: Round[],
    peserta: PesertaDraw[],
    pertandingan: DataPertandingan[]
) {
    const updatedRounds = rounds.map(round => ({
        ...round,
        matches: round.matches.map(match => ({ ...match })),
    }));

    pertandingan.forEach(item => {
        const round = updatedRounds.find(
            round =>
                round.title.toLowerCase() === item.babak.toLowerCase()
        );

        if (!round) return;

        const match = round.matches[item.nomor_pertandingan - 1];

        if (!match) return;

        const peserta1 = peserta.find(
            p => p.pendaftaran_id === item.peserta1_pendaftaran_id
        );

        const peserta2 = peserta.find(
            p => p.pendaftaran_id === item.peserta2_pendaftaran_id
        );

        if (peserta1) match.player1 = peserta1.nama_tampil;
        if (peserta2) match.player2 = peserta2.nama_tampil;

        if (item.status_pertandingan === "selesai") {
            match.loser1 =
                item.peserta1_pendaftaran_id !== item.pemenang_pendaftaran_id;

            match.loser2 =
                item.peserta2_pendaftaran_id !== item.pemenang_pendaftaran_id;

            if (
                item.babak.toLowerCase() === "final" &&
                item.pemenang_pendaftaran_id !== null
            ) {
                match.champion1 =
                    item.peserta1_pendaftaran_id ===
                    item.pemenang_pendaftaran_id;

                match.champion2 =
                    item.peserta2_pendaftaran_id ===
                    item.pemenang_pendaftaran_id;
            }
        }
    });

    return updatedRounds;
}

function PlayerName({
    name,
    isLoser = false,
    isChampion = false,
}: {
    name: string;
    isLoser?: boolean;
    isChampion?: boolean;
}) {
    const isPlaceholder =
        name === "BYE" || name.startsWith("Pemenang Match");

    if (isPlaceholder) {
        return (
            <div className="flex min-h-[48px] items-center bg-[#f8faf7] px-4 py-3">
                <span className="text-xs italic text-[#a0aaa0]">
                    {name}
                </span>
            </div>
        );
    }

    return (
        <div
            className={`flex min-h-[48px] items-center px-4 py-3 ${
                isLoser
                    ? "bg-[#fafafa]"
                    : isChampion
                        ? "bg-[#F0F8E9]"
                        : "bg-white"
            }`}
        >
            <div className="flex min-w-0 items-center gap-2">
                {isChampion && (
                    <Trophy
                        size={16}
                        className="shrink-0 text-[#D6A62E]"
                    />
                )}

                <span
                    className={`text-sm font-medium ${
                        isLoser
                            ? "text-[#a0a8a0]"
                            : isChampion
                                ? "text-[#456B32]"
                                : "text-[#344035]"
                    }`}
                >
                    {name}
                </span>
            </div>
        </div>
    );
}

export default function DrawBracket({
    kategori,
    usia,
    drawGenerated,
    peserta = [],
    pertandingan = [],
}: DrawBracketProps) {
    const rounds = updateRounds(
        generateRounds(peserta),
        peserta,
        pertandingan
    );

    return (
        <div className="overflow-hidden rounded-xl border border-[#e1e6dc] bg-white">
            <div className="flex flex-col justify-between gap-3 border-b border-[#e1e6dc] px-5 py-5 sm:flex-row sm:items-center sm:px-6">
                <div>
                    <h2 className="font-semibold text-[#293d30]">
                        Bagan Pertandingan
                    </h2>

                    <p className="mt-1 text-sm text-[#899389]">
                        {kategori} · {usia}
                    </p>
                </div>

                <span
                    className={`w-fit rounded-full px-3 py-1.5 text-xs font-medium ${
                        drawGenerated
                            ? "bg-[#eaf3e8] text-[#426448]"
                            : "bg-[#f3f5f2] text-[#788478]"
                    }`}
                >
                    {drawGenerated ? "Draw tersedia" : "Belum dibuat"}
                </span>
            </div>

            {!drawGenerated ? (
                <div className="px-5 py-16 text-center">
                    <p className="font-medium text-[#344035]">
                        Draw belum dibuat
                    </p>
                    <p className="mt-1 text-sm text-[#899389]">
                        Belum ada bagan pertandingan untuk kategori ini.
                    </p>
                </div>
            ) : peserta.length === 0 ? (
                <div className="px-5 py-16 text-center">
                    <p className="font-medium text-[#344035]">
                        Belum ada peserta
                    </p>
                    <p className="mt-1 text-sm text-[#899389]">
                        Belum ada peserta terkonfirmasi dengan pembayaran
                        terverifikasi pada kelas ini.
                    </p>
                </div>
            ) : (
                <div className="overflow-x-auto p-5 sm:p-6">
                    <div className="mb-5 flex items-center justify-between">
                        <p className="text-sm text-[#788478]">
                            Total{" "}
                            <span className="font-semibold text-[#344035]">
                                {peserta.length}
                            </span>{" "}
                            pendaftaran
                        </p>

                        <p className="text-xs text-[#a0aaa0]">
                            Geser untuk melihat seluruh babak
                        </p>
                    </div>

                    <div className="flex min-w-[950px] items-stretch gap-7">
                        {rounds.map((round, roundIndex) => (
                            <div
                                key={round.title}
                                className="flex w-[260px] shrink-0 flex-col"
                            >
                                <div className="mb-5 border-b border-[#e1e6dc] pb-3">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9aa399]">
                                                Babak {roundIndex + 1}
                                            </p>

                                            <h3 className="mt-1 text-sm font-semibold text-[#293d30]">
                                                {round.title}
                                            </h3>
                                        </div>

                                        <span className="rounded-md bg-[#f2f6f0] px-2 py-1 text-xs font-medium text-[#647764]">
                                            {round.matches.length} Match
                                        </span>
                                    </div>
                                </div>

                                <div className="flex flex-1 flex-col justify-around gap-5">
                                    {round.matches.map(match => (
                                        <div
                                            key={match.id}
                                            className="overflow-hidden rounded-lg border border-[#e1e6dc] bg-white transition hover:border-[#bdcdb9]"
                                        >
                                            <div className="flex items-center justify-between border-b border-[#edf0eb] bg-[#fafbf9] px-4 py-2.5">
                                                <span className="text-[11px] font-semibold tracking-wide text-[#526153]">
                                                    MATCH{" "}
                                                    {String(match.id).padStart(2, "0")}
                                                </span>

                                                <span className="text-[10px] text-[#a0aaa0]">
                                                    {round.title}
                                                </span>
                                            </div>

                                            <PlayerName
                                                name={match.player1}
                                                isLoser={match.loser1}
                                                isChampion={match.champion1}
                                            />

                                            <div className="border-t border-[#edf0eb]">
                                                <PlayerName
                                                    name={match.player2}
                                                    isLoser={match.loser2}
                                                    isChampion={match.champion2}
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