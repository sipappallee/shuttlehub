"use client";

import { useEffect, useState } from "react";
import { getPlayers, eventCategory, type PlayerApi, type Player } from "@/lib/player-api";
import PlayerCard from "./PlayersCard";
import SearchBar from "./SearchBar";
import Pagination from "./Pagination";

const PAGE_SIZE = 8;

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";

const getFotoUrl = (foto: string | null) => {
    if (!foto) return "/foto/player.jpg";

    const publicFotoPath = foto.replace(
        "/dokumen-peserta/",
        "/foto-peserta/"
    );

    if (publicFotoPath.startsWith("http")) {
        return publicFotoPath;
    }

    return `${API_URL}${publicFotoPath}`;
};

function formatPlayers(data: PlayerApi[]): Player[] {
    const grouped = new Map<string, PlayerApi[]>();

    data.forEach((item) => {
        const isDoubles = item.sektor.startsWith("Ganda");

        const key = isDoubles && item.pendaftaran_id
            ? `${item.pendaftaran_id}-${item.sektor}`
            : `player-${item.id}`;

        const group = grouped.get(key) || [];
        group.push(item);
        grouped.set(key, group);
    });

    return Array.from(grouped.values()).map((group) => {
        const first = group[0];
        const isDoubles = first.sektor.startsWith("Ganda");

        const names = group.map((item) => item.nama);

        return {
            id: String(first.id),
            name: isDoubles ? names.join(" & ") : first.nama,
            eventCategory: first.sektor,
            country: "Indonesia",
            countryFlag: "/foto/flag/indonesiaFlag.jpg",
            image: getFotoUrl(first.gambar_diri),
            image2: isDoubles && group[1]
                ? getFotoUrl(group[1].gambar_diri)
                : undefined,
            rank: first.rank ?? undefined,
            points: first.point,
        };
    });
}

export default function PlayersExplorer() {
    const [search, setSearch] = useState("");
    const [event, setEvent] = useState("all");
    const [page, setPage] = useState(1);
    const [players, setPlayers] = useState<Player[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function fetchPlayers() {
            try {
                setLoading(true);
                setError("");

                const data = await getPlayers();

                console.log("DATA FOTO DARI BACKEND:", data.map((item) => ({
                    nama: item.nama,
                    gambar_diri: item.gambar_diri,
                    pendaftaran_id: item.pendaftaran_id,
                })));

                console.log("URL FOTO:", data.map((item) => ({
                    nama: item.nama,
                    url: getFotoUrl(item.gambar_diri),
                })));

                setPlayers(formatPlayers(data));
            } catch (err) {
                console.error("Gagal mengambil data pemain:", err);
                setError("Gagal mengambil data pemain.");
            } finally {
                setLoading(false);
            }
        }

        fetchPlayers();
    }, []);

    const keyword = search.toLowerCase().trim();

    const filteredPlayers = players.filter((player) => {
        const searchMatch =
            player.name.toLowerCase().includes(keyword) ||
            player.country.toLowerCase().includes(keyword);

        const eventMatch =
            event === "all" || player.eventCategory === event;

        return searchMatch && eventMatch;
    });

    const totalPages =
        Math.ceil(filteredPlayers.length / PAGE_SIZE) || 1;

    const start = (page - 1) * PAGE_SIZE;

    const currentPlayers = filteredPlayers.slice(
        start,
        start + PAGE_SIZE
    );

    const handleEventChange = (value: string) => {
        setEvent(value);
        setPage(1);
    };

    const handleSearch = (value: string) => {
        setSearch(value);
        setPage(1);
    };

    return (
        <div className="space-y-5 sm:space-y-6">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <SearchBar
                    value={search}
                    onChange={handleSearch}
                    placeholder="Telusuri Pemain ...."
                    className="w-full lg:max-w-xs"
                />

                <select
                    value={event}
                    onChange={(e) => handleEventChange(e.target.value)}
                    aria-label="Filter event category"
                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none sm:w-auto"
                >
                    {eventCategory.map((item) => (
                        <option
                            key={item}
                            value={item === "Semua Sektor" ? "all" : item}
                        >
                            {item}
                        </option>
                    ))}
                </select>
            </div>

            {loading ? (
                <p className="py-12 text-center text-sm text-gray-500">
                    Memuat data pemain...
                </p>
            ) : error ? (
                <p className="py-12 text-center text-sm text-red-500">
                    {error}
                </p>
            ) : currentPlayers.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
                    {currentPlayers.map((player) => (
                        <PlayerCard
                            key={player.id}
                            player={player}
                        />
                    ))}
                </div>
            ) : (
                <div className="rounded-xl border border-gray-100 bg-white px-4 py-12 text-center sm:py-16">
                    <p className="text-sm text-gray-600">
                        Tidak ada pemain yang cocok dengan pencarian kamu.
                    </p>
                </div>
            )}

            {!loading && !error && filteredPlayers.length > 0 && (
                <Pagination
                    currentPage={page}
                    totalPages={totalPages}
                    onPageChange={setPage}
                />
            )}
        </div>
    );
}