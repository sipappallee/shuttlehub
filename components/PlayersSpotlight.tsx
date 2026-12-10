"use client";

import { ArrowRight, ChevronDown } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { getPlayers, type PlayerApi } from "@/lib/player-api";
import type { Player } from "@/lib/player-api";

const categories = [
    "Tunggal Putra",
    "Tunggal Putri",
    "Ganda Putra",
    "Ganda Putri",
    "Ganda Campuran",
];

const categoryLabels: Record<string, string> = {
    "Tunggal Putra": "Tunggal Putra",
    "Tunggal Putri": "Tunggal Putri",
    "Ganda Putra": "Ganda Putra",
    "Ganda Putri": "Ganda Putri",
    "Ganda Campuran": "Ganda Campuran",
};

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

export default function PlayerSpotlight() {
    const [selectedCategory, setSelectedCategory] = useState(categories[0]);
    const [isOpen, setIsOpen] = useState(false);
    const [players, setPlayers] = useState<Player[]>([]);
    const [loading, setLoading] = useState(true);

    const wrapperRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        async function fetchPlayers() {
            try {
                const data = await getPlayers();
                const formattedPlayers = formatPlayers(data);

                setPlayers(rankPlayers(formattedPlayers));
            } catch (error) {
                console.error("Gagal mengambil ranking pemain:", error);
            } finally {
                setLoading(false);
            }
        }

        fetchPlayers();
    }, []);

    const rankings = players
        .filter(
            (player) => player.eventCategory === selectedCategory
        )
        .sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999))
        .slice(0, 5);

    const spotlight = rankings[0];

    return (
        <section className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
            <div className="grid gap-5 lg:grid-cols-[340px_1fr] lg:gap-6">

                <div className="min-w-0">
                    <div className="mb-5 border-b border-[#cfd7d0] pb-3 sm:mb-6">
                        <h2 className="text-lg font-semibold text-[#1e2923] sm:text-xl md:text-2xl">
                            Peringkat Teratas
                        </h2>
                    </div>

                    {loading ? (
                        <div className="flex h-[360px] items-center justify-center rounded-xl bg-[#eaf0ea] text-sm text-[#8a938d] sm:h-[440px]">
                            Memuat data pemain...
                        </div>
                    ) : spotlight ? (
                        <Link
                            href={`/players/${spotlight.id}`}
                            className="group relative block h-[360px] overflow-hidden rounded-xl shadow-md transition-shadow hover:shadow-xl sm:h-[440px]"
                        >
                            {spotlight.image2 ? (
                                <div className="absolute inset-0 grid grid-cols-2 gap-0.5">
                                    <div className="relative">
                                        <Image
                                            src={spotlight.image}
                                            alt={spotlight.name.split(" & ")[0]}
                                            fill
                                            sizes="170px"
                                            className="object-cover"
                                            priority
                                            unoptimized
                                        />
                                    </div>

                                    <div className="relative">
                                        <Image
                                            src={spotlight.image2}
                                            alt={spotlight.name.split(" & ")[1] ?? spotlight.name}
                                            fill
                                            sizes="170px"
                                            className="object-cover"
                                            priority
                                            unoptimized
                                        />
                                    </div>
                                </div>
                            ) : (
                                <Image
                                    src={spotlight.image}
                                    alt={spotlight.name}
                                    fill
                                    sizes="(max-width: 1024px) 100vw, 340px"
                                    className="object-cover"
                                    priority
                                    unoptimized
                                />
                            )}

                            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

                            <div className="absolute bottom-0 w-full p-4 text-white sm:p-6">
                                <h3 className="text-xl font-bold sm:text-2xl">
                                    {spotlight.name}
                                </h3>

                                <p className="text-sm text-white/70">
                                    {spotlight.country} •{" "}
                                    {categoryLabels[spotlight.eventCategory] ??
                                        spotlight.eventCategory}
                                </p>

                                <div className="mt-4 grid grid-cols-2 border-t border-white/20 pt-3">
                                    <div>
                                        <p className="text-[10px] text-white/60">
                                            PERINGKAT
                                        </p>
                                        <p className="text-lg font-bold">
                                            #{spotlight.rank ?? "-"}
                                        </p>
                                    </div>

                                    <div className="text-right">
                                        <p className="text-[10px] text-white/60">
                                            POIN
                                        </p>
                                        <p className="text-lg font-bold">
                                            {spotlight.points?.toLocaleString("id-ID") ?? "-"}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-4 flex items-center justify-center gap-2 rounded bg-white/20 py-3 text-center text-sm font-medium backdrop-blur-sm transition-colors hover:bg-white/30">
                                    <span>Lihat Profil</span>
                                    <ArrowRight size={14} />
                                </div>
                            </div>
                        </Link>
                    ) : (
                        <div className="flex h-[360px] flex-col items-center justify-center rounded-xl border border-[#d8dfd9] bg-[#eaf0ea] px-5 text-center sm:h-[440px]">
                            <p className="text-base font-semibold text-[#3f4943]">
                                Belum Ada Pemain
                            </p>
                            <p className="mt-2 text-sm text-[#8a938d]">
                                Belum ada pemain terdaftar untuk sektor{" "}
                                {selectedCategory}.
                            </p>
                        </div>
                    )}
                </div>

                <div className="min-w-0">
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#cfd7d0] pb-3 sm:mb-6">
                        <h2 className="text-lg font-semibold text-[#1e2923] sm:text-xl md:text-2xl">
                            Peringkat ShuttleHub
                        </h2>

                        <div className="flex items-center gap-2 text-[10px] font-bold text-black sm:gap-4 sm:text-xs">
                            <div className="relative" ref={wrapperRef}>
                                <button
                                    type="button"
                                    onClick={() => setIsOpen((prev) => !prev)}
                                    className="flex items-center gap-1.5 rounded px-1.5 py-1 transition-colors hover:bg-[#eaf0ea] hover:text-[#3f4943] sm:gap-2"
                                >
                                    {categoryLabels[selectedCategory]}
                                    <ChevronDown
                                        size={12}
                                        className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                                    />
                                </button>

                                {isOpen && (
                                    <>
                                        <div
                                            className="fixed inset-0 z-10"
                                            onClick={() => setIsOpen(false)}
                                        />

                                        <div className="absolute right-0 top-full z-20 mt-1.5 w-40 overflow-hidden rounded-lg border border-[#d8dfd9] bg-white py-1 shadow-lg">
                                            {categories.map((category) => (
                                                <button
                                                    key={category}
                                                    type="button"
                                                    onClick={() => {
                                                        setSelectedCategory(category);
                                                        setIsOpen(false);
                                                    }}
                                                    className={`block w-full px-3 py-2 text-left text-[11px] transition-colors hover:bg-[#eaf0ea] ${category === selectedCategory
                                                        ? "bg-[#dfe9df] font-medium text-[#3c6e48]"
                                                        : "text-[#59645d]"
                                                        }`}
                                                >
                                                    {categoryLabels[category]}
                                                </button>
                                            ))}
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="overflow-hidden rounded-lg border border-[#d8dfd9] bg-white shadow-sm">
                        {loading ? (
                            <p className="p-6 text-center text-sm text-[#8a938d]">
                                Memuat data pemain...
                            </p>
                        ) : rankings.length > 0 ? (
                            rankings.map((player, index) => (
                                <Link
                                    key={player.id}
                                    href={`/players/${player.id}`}
                                    className={`grid grid-cols-[28px_36px_minmax(0,1fr)_55px] items-center gap-2 border-b border-[#d8dfd9] px-2.5 py-3 transition-colors last:border-b-0 hover:bg-[#dfe9df] sm:grid-cols-[45px_50px_minmax(0,1fr)_70px] sm:gap-3 sm:px-5 sm:py-2.5 ${index === 0 ? "bg-[#dfe9df]" : ""
                                        }`}
                                >
                                    <span className="text-center text-xs font-medium text-[#3f4943] sm:text-sm">
                                        {player.rank ?? index + 1}
                                    </span>

                                    <div className="flex h-9 w-9 shrink-0 overflow-hidden rounded-full sm:h-[42px] sm:w-[42px]">
                                        <div
                                            className={`relative h-full ${player.image2 ? "w-1/2" : "w-full"
                                                }`}
                                        >
                                            <Image
                                                src={player.image}
                                                alt={player.name.split(" & ")[0]}
                                                fill
                                                sizes="42px"
                                                className="object-cover"
                                                unoptimized
                                            />
                                        </div>

                                        {player.image2 && (
                                            <div className="relative h-full w-1/2">
                                                <Image
                                                    src={player.image2}
                                                    alt={player.name.split(" & ")[1] ?? player.name}
                                                    fill
                                                    sizes="42px"
                                                    className="object-cover"
                                                    unoptimized
                                                />
                                            </div>
                                        )}
                                    </div>

                                    <div className="min-w-0">
                                        <p className="whitespace-normal text-xs font-bold text-[#303a34] sm:text-sm">
                                            {player.name}
                                        </p>

                                        <div className="mt-1 flex min-w-0 items-center gap-1.5 sm:gap-2">
                                            <Image
                                                src={player.countryFlag}
                                                alt={`Bendera ${player.country}`}
                                                width={20}
                                                height={14}
                                                className="h-[11px] w-4 shrink-0 object-cover sm:h-[14px] sm:w-5"
                                                unoptimized
                                            />

                                            <span className="truncate text-[9px] font-bold text-[#8a938d] sm:text-[10px]">
                                                {player.country}
                                            </span>
                                        </div>
                                    </div>

                                    <span className="text-right text-[9px] font-bold text-[#59645d] sm:text-[10px]">
                                        {player.points?.toLocaleString("id-ID") ?? "-"}
                                    </span>
                                </Link>
                            ))
                        ) : (
                            <p className="p-6 text-center text-sm text-[#8a938d]">
                                Belum ada data atlet untuk sektor {selectedCategory}.
                            </p>
                        )}
                    </div>

                    <div className="mt-4 flex justify-center">
                        <Link
                            href="/rankings"
                            className="flex items-center gap-1 text-xs text-[#427934] transition hover:text-[#315d29] sm:text-sm"
                        >
                            Lihat Semua Peringkat
                            <ArrowRight size={14} />
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}