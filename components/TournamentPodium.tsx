"use client";

import Image from "next/image";
import type { TurnamenApi } from "@/lib/turnamen-api";
import { Trophy } from "lucide-react";

type ApiRecord = Record<string, unknown>;

export type PodiumMatch = {
    id: number;
    kelas_turnamen_id: number | ApiRecord;
    peserta1?: ApiRecord[];
    peserta2?: ApiRecord[];
    peserta1_pendaftaran_id?: number;
    peserta2_pendaftaran_id?: number;
    pemenang_pendaftaran_id?: number | null;
    babak?: string;
    status_pertandingan?: string;
};

type Props = {
    tournament: TurnamenApi;
    category: string;
    age: string;
    matches: PodiumMatch[];
};

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";

const categories = [
    { name: "Tunggal Putra", sector: "Tunggal Putra" },
    { name: "Tunggal Putri", sector: "Tunggal Putri" },
    { name: "Ganda Putra", sector: "Ganda Putra" },
    { name: "Ganda Putri", sector: "Ganda Putri" },
    { name: "Ganda Campuran", sector: "Ganda Campuran" },
];

type PodiumSide = {
    id: number;
    name: string;
    image: string;
};

type PodiumPlayer = PodiumSide & {
    position: string;
};

function getRecord(value: unknown): ApiRecord {
    return value && typeof value === "object"
        ? value as ApiRecord
        : {};
}

function getText(value: unknown) {
    return typeof value === "string" || typeof value === "number"
        ? String(value)
        : "";
}

function getClassId(match: PodiumMatch) {
    const kelas = getRecord(match.kelas_turnamen_id);

    return Number(kelas.id || match.kelas_turnamen_id);
}

function getClassInfo(match: PodiumMatch) {
    return getRecord(match.kelas_turnamen_id);
}

function getSide(
    participants: ApiRecord[] = [],
    registrationId?: number
): PodiumSide {
    const names = participants
        .map((item) =>
            getText(item.nama_lengkap) ||
            getText(item.nama_panggilan)
        )
        .filter(Boolean);

    const firstParticipant = participants[0] || {};

    return {
        id: registrationId ?? Number(firstParticipant.pendaftaran_id || 0),
        name: names.join(" & ") || "Nama belum tersedia",
        image: getText(firstParticipant.foto_peserta),
    };
}

function getImageUrl(path: string) {
    if (!path) return "";

    return path.startsWith("http")
        ? path
        : `${API_URL}${path}`;
}

function getInitials(name: string) {
    return name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0])
        .join("")
        .toUpperCase();
}

function getPodiumPlayers(matches: PodiumMatch[]): PodiumPlayer[] {
    const finishedMatches = matches.filter(
        (match) => match.status_pertandingan === "selesai"
    );

    const finalMatch = finishedMatches.find(
        (match) => match.babak?.toLowerCase().trim() === "final"
    );

    const semifinalMatches = finishedMatches.filter((match) => {
        const round = match.babak?.toLowerCase().replace(/\s/g, "");
        return round === "semifinal";
    });

    if (
        !finalMatch ||
        finalMatch.pemenang_pendaftaran_id == null
    ) {
        return [];
    }

    const finalPlayer1 = getSide(
        finalMatch.peserta1,
        finalMatch.peserta1_pendaftaran_id
    );

    const finalPlayer2 = getSide(
        finalMatch.peserta2,
        finalMatch.peserta2_pendaftaran_id
    );

    const winnerId = finalMatch.pemenang_pendaftaran_id;

    let champion: PodiumSide;
    let runnerUp: PodiumSide;

    if (finalPlayer1.id === winnerId) {
        champion = finalPlayer1;
        runnerUp = finalPlayer2;
    } else if (finalPlayer2.id === winnerId) {
        champion = finalPlayer2;
        runnerUp = finalPlayer1;
    } else {
        return [];
    }

    const result: PodiumPlayer[] = [
        {
            ...champion,
            position: "1",
        },
        {
            ...runnerUp,
            position: "2",
        },
    ];

    semifinalMatches.forEach((match) => {
        if (match.pemenang_pendaftaran_id == null) return;

        const player1 = getSide(
            match.peserta1,
            match.peserta1_pendaftaran_id
        );

        const player2 = getSide(
            match.peserta2,
            match.peserta2_pendaftaran_id
        );

        let loser: PodiumSide;

        if (player1.id === match.pemenang_pendaftaran_id) {
            loser = player2;
        } else if (player2.id === match.pemenang_pendaftaran_id) {
            loser = player1;
        } else {
            return;
        }

        result.push({
            ...loser,
            position: "3/4",
        });
    });

    return result;
}

export default function TournamentPodium({
    tournament,
    category,
    age,
    matches,
}: Props) {
    const selectedCategories =
        category === "Semua Sektor"
            ? categories
            : categories.filter((item) => item.sector === category);

    const classGroups = new Map<number, PodiumMatch[]>();

    matches.forEach((match) => {
        const classId = getClassId(match);

        if (!classId) return;

        if (!classGroups.has(classId)) {
            classGroups.set(classId, []);
        }

        classGroups.get(classId)!.push(match);
    });

    return (
        <div className="space-y-6 sm:space-y-8">
            {tournament.status !== "selesai" ? (
                <div className="rounded-lg border border-[#9fb5a5] bg-[#edf5ee] p-5 text-center sm:p-10">
                    <p className="text-base font-semibold text-[#344035] sm:text-lg">
                        HASIL BELUM TERSEDIA
                    </p>

                    <p className="mt-2 text-xs text-gray-500 sm:text-sm">
                        Podium akan tersedia setelah turnamen selesai.
                    </p>
                </div>
            ) : (
                selectedCategories.map((item) => {
                    const groups = Array.from(classGroups.entries())
                        .filter(([, classMatches]) => {
                            const kelas = getClassInfo(classMatches[0]);

                            const sectorMatch =
                                getText(kelas.sektor) === item.sector;

                            const ageMatch =
                                age === "All" ||
                                getText(kelas.kategori_usia) === age;

                            return sectorMatch && ageMatch;
                        });

                    const podiumGroups = groups.map(([classId, classMatches]) => ({
                        classId,
                        age: getText(
                            getClassInfo(classMatches[0]).kategori_usia
                        ),
                        players: getPodiumPlayers(classMatches),
                    }));

                    const availableGroups = podiumGroups.filter(
                        (group) => group.players.length > 0
                    );

                    return (
                        <section
                            key={item.name}
                            className="space-y-5"
                        >
                            <div className="flex items-center gap-3">
                                <div className="h-7 w-1 rounded-full bg-[#344035]" />
                                <h3 className="text-lg font-bold text-[#26352a] sm:text-xl">
                                    {item.name}
                                </h3>
                            </div>

                            {availableGroups.length === 0 ? (
                                <div className="rounded-xl border border-[#e5ebe5] bg-white px-4 py-12 text-center">
                                    <Trophy className="mx-auto mb-3 h-7 w-7 text-gray-300" />
                                    <p className="text-sm font-semibold text-[#344035]">
                                        Belum Ada Hasil
                                    </p>
                                    <p className="mt-1 text-xs text-gray-500">
                                        Belum ada hasil Final dan Semifinal untuk kategori ini.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    {availableGroups.map((group) => (
                                        <div
                                            key={group.classId}
                                            className="rounded-2xl border border-[#e5ebe5] bg-[#f8faf8] p-4 sm:p-6"
                                        >
                                            <div className="mb-5 flex items-center justify-between">
                                                <div>
                                                    <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400">
                                                        Kategori Usia
                                                    </p>
                                                    <h4 className="mt-1 text-base font-bold text-[#344035]">
                                                        {group.age || "Kategori usia"}
                                                    </h4>
                                                </div>

                                                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e9f0e9]">
                                                    <Trophy className="h-4 w-4 text-[#718b73]" />
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5">
                                                {group.players.map((player) => (
                                                    <div
                                                        key={`${player.position}-${player.id}`}
                                                        className={`min-w-0 overflow-hidden rounded-xl border bg-white transition hover:-translate-y-1 hover:shadow-md ${player.position === "1"
                                                            ? "border-[#c4a45d] shadow-sm"
                                                            : "border-[#e3e9e3]"
                                                            }`}
                                                    >
                                                        <div className="relative">
                                                            {player.image ? (
                                                                <Image
                                                                    src={getImageUrl(player.image)}
                                                                    alt={player.name}
                                                                    width={400}
                                                                    height={300}
                                                                    unoptimized
                                                                    className="h-32 w-full object-cover sm:h-44"
                                                                />
                                                            ) : (
                                                                <div className="flex h-32 items-center justify-center bg-[#edf3ed] text-3xl font-bold text-[#344035] sm:h-44">
                                                                    {getInitials(player.name)}
                                                                </div>
                                                            )}

                                                            <div
                                                                className={`absolute left-2 top-2 rounded-full px-2.5 py-1 text-[9px] font-bold ${player.position === "1"
                                                                    ? "bg-[#c4a45d] text-white"
                                                                    : "bg-white/95 text-[#344035]"
                                                                    }`}
                                                            >
                                                                {player.position === "1"
                                                                    ? "JUARA 1"
                                                                    : player.position === "2"
                                                                        ? "JUARA 2"
                                                                        : "JUARA 3/4"}
                                                            </div>
                                                        </div>

                                                        <div className="p-3">
                                                            <p className="break-words text-xs font-bold leading-relaxed text-[#344035] sm:text-sm">
                                                                {player.name}
                                                            </p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    );

                })
            )}
        </div>
    );
}