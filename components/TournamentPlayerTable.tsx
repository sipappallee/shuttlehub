"use client";

import { useState } from "react";
import type { TournamentPlayerApi } from "@/lib/turnamen-player-api";
import Pagination from "./Pagination";

type Props = {
    players: TournamentPlayerApi[];
};

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";

const PAGE_SIZE = 5;

function getFotoUrl(foto: string | null) {
    if (!foto) return "/foto/default-player.png";

    const fotoPath = foto.replace(
        "/dokumen-peserta/",
        "/foto-peserta/"
    );

    if (fotoPath.startsWith("http")) {
        return fotoPath;
    }

    return `${API_URL}${fotoPath.startsWith("/") ? "" : "/"}${fotoPath}`;
}

export default function TournamentPlayerTable({ players }: Props) {
    const [page, setPage] = useState(1);

    const selectedPlayers = players;

    const allPlayers = selectedPlayers.flatMap((registration) =>
        (registration.peserta || []).map((player) => ({
            ...player,
            sektor: registration.sektor,
        }))
    );

    const sortedPlayers = [...allPlayers].sort(
        (a, b) => (b.point ?? 0) - (a.point ?? 0)
    );

    const rankMap = new Map<number, number>();
    let currentRank = 0;

    sortedPlayers.forEach((player, index) => {
        if (
            index === 0 ||
            (player.point ?? 0) !==
                (sortedPlayers[index - 1].point ?? 0)
        ) {
            currentRank = index + 1;
        }

        rankMap.set(player.id, currentRank);
    });

    const totalPages = Math.ceil(selectedPlayers.length / PAGE_SIZE);
    const safePage = Math.min(page, Math.max(totalPages, 1));

    const startIndex = (safePage - 1) * PAGE_SIZE;

    const paginatedPlayers = selectedPlayers.slice(
        startIndex,
        startIndex + PAGE_SIZE
    );

    const groupedPlayers = paginatedPlayers.map((registration) =>
        [...(registration.peserta || [])].sort(
            (a, b) => a.urutan_pemain - b.urutan_pemain
        )
    );

    return (
        <section className="mt-6 overflow-hidden rounded-xl border border-[#e5ebe5] bg-white shadow-sm">
            <div className="p-3 sm:p-5">
                {selectedPlayers.length > 0 ? (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[580px] border-separate border-spacing-y-2 text-xs sm:text-sm">
                                <thead>
                                    <tr className="text-[#6b776c]">
                                        <th className="w-16 px-3 py-2 text-center text-xs font-bold sm:w-20">
                                            MAIN
                                        </th>
                                        <th className="px-3 py-2 text-left text-xs font-bold">
                                            PLAYERS
                                        </th>
                                        <th className="whitespace-nowrap px-3 py-2 text-center text-xs font-bold">
                                            KATEGORI USIA
                                        </th>
                                        <th className="w-20 px-3 py-2 text-center text-xs font-bold">
                                            RANK
                                        </th>
                                        <th className="px-3 py-2 text-left text-xs font-bold">
                                            COUNTRY
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {groupedPlayers.map((group, index) => {
                                        const registration =
                                            paginatedPlayers[index];

                                        return (
                                            <tr
                                                key={registration.pendaftaran_id}
                                                className="bg-[#eef5ef] text-[#344035]"
                                            >
                                                <td className="rounded-l-lg px-3 py-3 text-center">
                                                    {startIndex + index + 1}
                                                </td>

                                                <td className="px-3 py-3">
                                                    <div className="flex flex-col gap-2">
                                                        {group.map((player) => (
                                                            <div
                                                                key={player.id}
                                                                className="flex items-center gap-2"
                                                            >
                                                                <img
                                                                    src={getFotoUrl(
                                                                        player.gambar_diri
                                                                    )}
                                                                    alt={player.nama}
                                                                    onError={(e) => {
                                                                        e.currentTarget.src =
                                                                            "/foto/default-player.png";
                                                                    }}
                                                                    className="h-10 w-10 shrink-0 rounded-full border border-[#dce8dc] object-cover"
                                                                />

                                                                <span className="font-medium">
                                                                    {player.nama}
                                                                </span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </td>

                                                <td className="whitespace-nowrap px-3 py-3 text-center">
                                                    {registration.kategori_usia || "-"}
                                                </td>

                                                <td className="px-3 py-3 text-center">
                                                    <div className="flex flex-col gap-2">
                                                        {group.map((player) => (
                                                            <div
                                                                key={player.id}
                                                                className="flex h-10 items-center justify-center font-semibold"
                                                            >
                                                                {rankMap.has(player.id)
                                                                    ? `#${rankMap.get(player.id)}`
                                                                    : "-"}
                                                            </div>
                                                        ))}
                                                    </div>
                                                </td>

                                                <td className="rounded-r-lg px-3 py-3">
                                                    <div className="flex items-center gap-2">
                                                        <img
                                                            src="/foto/flag/indonesiaflag.jpg"
                                                            alt="Indonesia"
                                                            className="h-4 w-6 rounded-sm object-cover"
                                                        />
                                                        <span>Indonesia</span>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {totalPages > 0 && (
                            <div className="mt-5 flex justify-center">
                                <Pagination
                                    currentPage={safePage}
                                    totalPages={totalPages}
                                    onPageChange={setPage}
                                />
                            </div>
                        )}
                    </>
                ) : (
                    <div className="rounded-lg bg-[#f8faf8] py-10 text-center">
                        <p className="text-sm font-medium text-[#344035]">
                            Belum Ada Peserta
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                            Peserta yang terdaftar akan muncul di sini.
                        </p>
                    </div>
                )}
            </div>
        </section>
    );
}