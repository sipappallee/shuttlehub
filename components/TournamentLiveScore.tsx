"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Trophy } from "lucide-react";
import { socket, joinLiveScore } from "@/lib/socket";
import type { TurnamenApi } from "@/lib/turnamen-api";
import LiveMatchCard, {
    type Pertandingan,
} from "@/components/LiveMatchCard";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";

type LiveScoreUpdate = {
    pertandingan_id: number;
    game: {
        id: number;
        nomor_game: number;
        skor_peserta1: number;
        skor_peserta2: number;
    };
    status_pertandingan: string;
    pemenang_pertandingan: number | null;
};

type StatusUpdate = {
    pertandingan_id: number;
    status_pertandingan: string;
};

type Props = {
    tournament: TurnamenApi;
};

export default function TournamentLiveScore({
    tournament,
}: Props) {
    const params = useParams<{ slug: string }>();
    const slug = params.slug;

    const [matches, setMatches] = useState<Pertandingan[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        const handleLiveUpdate = (data: LiveScoreUpdate) => {
            setMatches((current) =>
                current.map((match) => {
                    if (
                        Number(match.id) !==
                        Number(data.pertandingan_id)
                    ) {
                        return match;
                    }

                    const games = [
                        ...(match.game_pertandingan || []),
                    ];

                    const index = games.findIndex(
                        (game) =>
                            game.nomor_game ===
                            data.game.nomor_game
                    );

                    if (index >= 0) {
                        games[index] = data.game;
                    } else {
                        games.push(data.game);
                    }

                    return {
                        ...match,
                        game_pertandingan: games.sort(
                            (a, b) =>
                                a.nomor_game - b.nomor_game
                        ),
                        status_pertandingan:
                            data.status_pertandingan,
                    };
                })
            );
        };

        const handleStatusUpdate = (data: StatusUpdate) => {
            setMatches((current) =>
                current.map((match) =>
                    Number(match.id) ===
                        Number(data.pertandingan_id)
                        ? {
                            ...match,
                            status_pertandingan:
                                data.status_pertandingan,
                        }
                        : match
                )
            );
        };

        const fetchMatches = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await fetch(
                    `${API_URL}/pertandingan`,
                    {
                        cache: "no-store",
                    }
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(
                        result.message ||
                        "Gagal mengambil data pertandingan."
                    );
                }

                const allMatches: Pertandingan[] =
                    Array.isArray(result.data)
                        ? result.data
                        : [];

                const tournamentId = Number(
                    (tournament as any).id
                );

                const tournamentName = tournament.nama;

                const filteredMatches = allMatches.filter(
                    (match) => {
                        if (
                            match.status_publikasi !== "published"
                        ) {
                            return false;
                        }

                        const relationId =
                            typeof (match as any).turnamen_id ===
                                "object"
                                ? (match as any).turnamen_id?.id
                                : (match as any).turnamen_id;

                        const classRelationId =
                            typeof (match as any).kelas_turnamen_id
                                ?.turnamen_id === "object"
                                ? (match as any).kelas_turnamen_id
                                    ?.turnamen_id?.id
                                : (match as any).kelas_turnamen_id
                                    ?.turnamen_id;

                        const matchTournamentId =
                            (match as any).turnamen?.id ||
                            relationId ||
                            classRelationId ||
                            (match as any).kelas_turnamen_id
                                ?.turnamen?.id;

                        if (matchTournamentId) {
                            return (
                                Number(matchTournamentId) ===
                                tournamentId
                            );
                        }

                        return (
                            (match as any).turnamen?.nama ===
                            tournamentName
                        );
                    }
                );

                const sortedMatches = filteredMatches
                    .map((match) => ({
                        ...match,
                        peserta1: match.peserta1 || [],
                        peserta2: match.peserta2 || [],
                        game_pertandingan: [
                            ...(match.game_pertandingan || []),
                        ].sort(
                            (a, b) =>
                                a.nomor_game - b.nomor_game
                        ),
                    }))
                    .sort((a, b) => {
                        const statusOrder: Record<
                            string,
                            number
                        > = {
                            berlangsung: 1,
                            belum_dimulai: 2,
                            ditunda: 3,
                            selesai: 4,
                            dibatalkan: 5,
                        };

                        return (
                            (statusOrder[
                                a.status_pertandingan
                            ] || 99) -
                            (statusOrder[
                                b.status_pertandingan
                            ] || 99)
                        );
                    });

                if (active) {
                    setMatches(sortedMatches);

                    sortedMatches.forEach((match) => {
                        joinLiveScore(match.id);
                    });
                }
            } catch (err) {
                if (active) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Terjadi kesalahan."
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        socket.on(
            "liveScoreUpdated",
            handleLiveUpdate
        );

        socket.on(
            "matchStatusUpdated",
            handleStatusUpdate
        );

        fetchMatches();

        return () => {
            active = false;

            socket.off(
                "liveScoreUpdated",
                handleLiveUpdate
            );

            socket.off(
                "matchStatusUpdated",
                handleStatusUpdate
            );
        };
    }, [tournament]);

    const liveMatches = matches.filter(
        (match) =>
            match.status_pertandingan === "berlangsung"
    );

    const otherMatches = matches.filter(
        (match) =>
            match.status_pertandingan !== "berlangsung"
    );

    return (
        <main className="mx-auto w-full max-w-6xl px-4 pb-12 pt-8 sm:px-6 sm:pt-10">
            {loading && (
                <div className="py-16 text-center text-sm text-[#849087]">
                    Memuat data pertandingan...
                </div>
            )}

            {!loading && error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-6 text-center text-sm text-red-600">
                    {error}
                </div>
            )}

            {!loading &&
                !error &&
                matches.length === 0 && (
                    <div className="rounded-xl border border-dashed border-[#dfe7e0] bg-white px-4 py-16 text-center">
                        <Trophy
                            size={34}
                            className="mx-auto text-[#a1afa3]"
                        />

                        <h2 className="mt-4 text-base font-bold text-[#344035]">
                            Belum ada pertandingan
                        </h2>

                        <p className="mt-2 text-sm text-[#849087]">
                            Belum ada pertandingan yang
                            dipublikasikan untuk turnamen ini.
                        </p>
                    </div>
                )}

            {!loading && !error && matches.length > 0 && (
                <>
                    {liveMatches.length > 0 && (
                        <section>
                            <div className="mb-5 flex items-center justify-between border-b border-[#e1e8e2] pb-3">
                                <div>
                                    <h2 className="text-lg font-bold text-[#26372d]">
                                        Sedang Berlangsung
                                    </h2>

                                    <p className="mt-1 text-sm text-[#849087]">
                                        Pertandingan yang sedang berjalan
                                    </p>
                                </div>

                                <span className="rounded-full bg-[#fcebea] px-3 py-1 text-xs font-semibold text-[#bd4b43]">
                                    {liveMatches.length} Live
                                </span>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {liveMatches.map((match) => (
                                    <LiveMatchCard
                                        key={match.id}
                                        match={match}
                                        slug={slug}
                                    />
                                ))}
                            </div>
                        </section>
                    )}

                    {otherMatches.length > 0 && (
                        <section className="mt-10">
                            <div className="mb-5 border-b border-[#e1e8e2] pb-3">
                                <h2 className="text-lg font-bold text-[#26372d]">
                                    {liveMatches.length > 0
                                        ? "Pertandingan Lainnya"
                                        : "Daftar Pertandingan"}
                                </h2>

                                <p className="mt-1 text-sm text-[#849087]">
                                    Jadwal dan hasil pertandingan turnamen
                                </p>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {otherMatches.map((match) => (
                                    <LiveMatchCard
                                        key={match.id}
                                        match={match}
                                        slug={slug}
                                    />
                                ))}
                            </div>
                        </section>
                    )}
                </>
            )}
        </main>
    );
}