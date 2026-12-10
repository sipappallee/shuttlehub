"use client";

import { useEffect, useState } from "react";
import { getPlayers, type PlayerApi } from "@/lib/player-api";
import type { Player } from "@/lib/player-api";
import TablePlayer from "./TablePlayer";
import SearchBar from "./SearchBar";
import Pagination from "./Pagination";

const PAGE_SIZE = 10;

const categories = [
    "Tunggal Putra",
    "Tunggal Putri",
    "Ganda Putra",
    "Ganda Putri",
    "Ganda Campuran",
];

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";

function getFotoUrl(foto: string | null) {
    if (!foto) return "/foto/player.jpg";

    const publicFotoPath = foto.replace(
        "/dokumen-peserta/",
        "/foto-peserta/"
    );

    if (publicFotoPath.startsWith("http")) {
        return publicFotoPath;
    }

    return `${API_URL}${publicFotoPath}`;
}

function formatPlayers(data: PlayerApi[]): Player[] {
    const result: Player[] = [];
    const processed = new Set<string>();

    data.forEach((item) => {
        const isDoubles =
            item.sektor.startsWith("Ganda") &&
            item.pendaftaran_id !== null;

        const group = isDoubles
            ? data.filter(
                (player) =>
                    player.pendaftaran_id === item.pendaftaran_id &&
                    player.sektor === item.sektor
            )
            : [item];

        const groupKey = isDoubles
            ? `${item.pendaftaran_id}-${item.sektor}`
            : String(item.id);

        if (processed.has(groupKey)) return;

        processed.add(groupKey);

        const sortedGroup = [...group].sort(
            (a, b) =>
                (a.urutan_pemain ?? 0) - (b.urutan_pemain ?? 0)
        );

        const playerIds = sortedGroup
            .map((player) => player.id)
            .sort((a, b) => a - b);

        const tournamentCount = new Set(
            data
                .filter((player) => {
                    if (
                        player.sektor !== item.sektor ||
                        player.riwayat_turnamen?.status_pendaftaran !== "confirmed"
                    ) {
                        return false;
                    }

                    if (!isDoubles) {
                        return player.id === item.id;
                    }

                    const registrationGroup = data.filter(
                        (p) =>
                            p.pendaftaran_id === player.pendaftaran_id &&
                            p.sektor === player.sektor
                    );

                    const registrationIds = registrationGroup
                        .map((p) => p.id)
                        .sort((a, b) => a - b);

                    return registrationIds.join(",") === playerIds.join(",");
                })
                .map((player) => player.riwayat_turnamen?.nama_turnamen)
                .filter((name): name is string => Boolean(name))
        ).size;

        result.push({
            id: String(sortedGroup[0].id),
            name: sortedGroup.map((player) => player.nama).join(" & "),
            eventCategory: item.sektor,
            country: "Indonesia",
            countryFlag: "/foto/flag/indonesiaFlag.jpg",
            image: getFotoUrl(sortedGroup[0].gambar_diri),
            image2: sortedGroup[1]
                ? getFotoUrl(sortedGroup[1].gambar_diri)
                : undefined,
            points: sortedGroup[0].point,
            tournamentCount,
        });
    });

    return result;
}

function rankPlayers(players: Player[]): Player[] {
    const rankedPlayers: Player[] = [];

    categories.forEach((category) => {
        const sectorPlayers = players
            .filter((player) => player.eventCategory === category)
            .sort(
                (a, b) => (b.points ?? 0) - (a.points ?? 0)
            );

        sectorPlayers.forEach((player) => {
            const rank =
                sectorPlayers.findIndex(
                    (item) => item.points === player.points
                ) + 1;

            rankedPlayers.push({
                ...player,
                rank,
            });
        });
    });

    return rankedPlayers;
}

export default function RankingsExplorer() {
    const [players, setPlayers] = useState<Player[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [event, setEvent] = useState("Tunggal Putra");
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);

    useEffect(() => {
        async function fetchPlayers() {
            try {
                const data = await getPlayers();
                const formattedPlayers = formatPlayers(data);

                setPlayers(rankPlayers(formattedPlayers));
            } catch (error) {
                console.error("Gagal mengambil data ranking:", error);
                setError("Gagal mengambil data pemain.");
            } finally {
                setLoading(false);
            }
        }

        fetchPlayers();
    }, []);

    const keyword = search.toLowerCase().trim();

    const filteredPlayers = players
        .filter((player) => {
            const matchesEvent = player.eventCategory === event;

            const matchesSearch =
                player.name.toLowerCase().includes(keyword) ||
                player.country.toLowerCase().includes(keyword);

            return matchesEvent && matchesSearch;
        })
        .sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));

    const totalPages = Math.ceil(
        filteredPlayers.length / PAGE_SIZE
    ) || 1;

    const startIndex = (page - 1) * PAGE_SIZE;

    const currentPlayers = filteredPlayers.slice(
        startIndex,
        startIndex + PAGE_SIZE
    );

    function handleEventChange(value: string) {
        setEvent(value);
        setSearch("");
        setPage(1);
    }

    return (
        <section className="bg-white px-5 py-10 md:px-8">
            <div className="mx-auto max-w-6xl">
                <div className="mb-5 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end sm:gap-6">
                    <div>
                        <h2 className="text-lg font-semibold text-[#263128]">
                            Peringkat Badminton
                        </h2>

                        <p className="text-sm text-gray-500">
                            {event}
                        </p>
                    </div>

                    <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-end sm:gap-4">
                        <div className="w-full sm:w-64">
                            <label
                                htmlFor="event-category"
                                className="mb-2 block text-sm font-medium text-[#344035]"
                            >
                                Sektor
                            </label>

                            <select
                                id="event-category"
                                value={event}
                                onChange={(e) =>
                                    handleEventChange(e.target.value)
                                }
                                className="w-full rounded-lg border border-[#d7e0d9] bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition focus:border-[#8eaa94] focus:ring-2 focus:ring-[#dcebdd]"
                            >
                                {categories.map((item) => (
                                    <option key={item} value={item}>
                                        {item}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="w-full sm:w-72">
                            <SearchBar
                                value={search}
                                onChange={(value) => {
                                    setSearch(value);
                                    setPage(1);
                                }}
                                placeholder="Telusuri Pemain ..."
                                className="w-full"
                            />
                        </div>
                    </div>
                </div>

                <div className="overflow-hidden rounded-lg border border-gray-200">
                    {loading ? (
                        <p className="p-8 text-center text-sm text-gray-500">
                            Memuat data peringkat...
                        </p>
                    ) : error ? (
                        <p className="p-8 text-center text-sm text-red-500">
                            {error}
                        </p>
                    ) : (
                        <TablePlayer
                            title={`${event} Ranking`}
                            players={currentPlayers}
                        />
                    )}
                </div>

                {!loading && !error && filteredPlayers.length > 0 && (
                    <div className="mt-6">
                        <Pagination
                            currentPage={page}
                            totalPages={totalPages}
                            onPageChange={setPage}
                        />
                    </div>
                )}
            </div>
        </section>
    );
}