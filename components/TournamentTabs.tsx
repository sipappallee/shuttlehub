"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import TournamentInfo from "./TournamentInfo";
import CompetitionCategories from "./CompetitionCategory";
import TournamentPlayerTable from "./TournamentPlayerTable";
import SearchBar from "./SearchBar";
import TournamentDraw from "./TournamentDraw";
import CategoryTabs from "./CategoryTabs";
import TournamentMatches from "./TournamentMatches";
import type { TurnamenApi } from "@/lib/turnamen-api";
import { getTournamentPlayers, type TournamentPlayerApi } from "@/lib/turnamen-player-api";

type Props = {
    tournament: TurnamenApi;
    liveScore?: boolean;
};

const tabs = ["INFORMASI", "PLAYER", "DRAW", "MATCHES"];

const categories = [
    { kode: "MS", nama: "Tunggal Putra" },
    { kode: "WS", nama: "Tunggal Putri" },
    { kode: "MD", nama: "Ganda Putra" },
    { kode: "WD", nama: "Ganda Putri" },
    { kode: "XD", nama: "Ganda Campuran" },
];

export default function TournamentTabs({
    tournament,
    liveScore = false,
}: Props) {
    const router = useRouter();

    const [activeTab, setActiveTab] = useState(
        liveScore ? "" : "INFORMASI"
    );
    const [activeCategory, setActiveCategory] = useState("Tunggal Putra"); 
    const [drawCategory, setDrawCategory] = useState("Tunggal Putra");
    const [drawAgeCategory, setDrawAgeCategory] = useState("All");
    const [search, setSearch] = useState("");
    const [playersData, setPlayersData] = useState<TournamentPlayerApi[]>([]);
    const [loadingPlayers, setLoadingPlayers] = useState(false);
    const [playerError, setPlayerError] = useState("");

    useEffect(() => {
        const fetchPlayers = async () => {
            try {
                setLoadingPlayers(true);
                setPlayerError("");

                const data = await getTournamentPlayers(tournament.id);
                setPlayersData(data);
            } catch (error) {
                console.error("Error mengambil pemain:", error);
                setPlayerError("Gagal memuat data pemain.");
            } finally {
                setLoadingPlayers(false);
            }
        };

        fetchPlayers();
    }, [tournament.id]);

    const tournamentPlayers = playersData.filter(
        (player) => player.sektor === activeCategory
    );

    const filteredPlayers = tournamentPlayers.filter((player) => {
        const keyword = search.toLowerCase();

        return String(
            (player as TournamentPlayerApi & { nama?: string }).nama ?? ""
        )
            .toLowerCase()
            .includes(keyword);
    });

    const handleTabClick = (tab: string) => {
        if (liveScore) {
            sessionStorage.setItem("tournament-tab", tab);
            router.push(`/tournament/${tournament.slug}`);
            return;
        }

        setActiveTab(tab);
        sessionStorage.setItem("tournament-tab", tab);
    };

    const totalPeserta = new Set(
        tournamentPlayers.map((player) => player.pendaftaran_id)
    ).size;

    const isGanda = activeCategory.startsWith("Ganda");

    const drawAgeCategories = [
        ...new Set(
            tournament.kelas_turnamen
                .filter((kelas) => kelas.sektor === drawCategory)
                .map((kelas) => kelas.kategori_usia)
        ),
    ];

    return (
        <div className="relative z-20 mx-auto -mt-6 w-full min-w-0 max-w-5xl px-3 sm:-mt-10 sm:px-4">
            <div className="rounded-lg border border-[#d5ddd7] bg-[#f5faf5] p-3 shadow-md sm:p-5">
                <div className="grid grid-cols-2 gap-y-3 sm:grid-cols-4 sm:gap-y-0">
                    {tabs.map((tab) => (
                        <button
                            key={tab}
                            onClick={() => handleTabClick(tab)}
                            className={`mx-auto w-fit max-w-full px-2 pb-2 text-xs font-bold sm:px-3 sm:text-sm ${activeTab === tab
                                    ? "border-b-2 border-[#344035] text-[#344035]"
                                    : "text-gray-500 hover:text-[#344035]"
                                }`}
                        >
                            {{
                                INFORMASI: "INFORMASI",
                                PLAYER: "PEMAIN",
                                DRAW: "BAGAN",
                                MATCHES: "PERTANDINGAN",
                            }[tab]}
                        </button>
                    ))}
                </div>
            </div>

            {activeTab && (
                <div className="mb-8 mt-6 min-w-0 sm:mb-10 sm:mt-8">
                    {activeTab === "INFORMASI" && (
                        <>
                            <TournamentInfo tournament={tournament} />
                            <CompetitionCategories
                                tournament={tournament}
                                players={playersData}
                            />
                        </>
                    )}

                    {activeTab === "PLAYER" && (
                        <div className="min-w-0">
                            <CategoryTabs
                                categories={categories}
                                activeCategory={activeCategory}
                                onChange={setActiveCategory}
                            />

                            <div className="mb-4 mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <h2 className="text-lg font-bold text-[#111] sm:text-2xl">
                                    Peserta Utama - {totalPeserta}{" "}
                                    {isGanda ? "Pasangan" : "Pemain"}
                                </h2>

                                <div className="w-full min-w-0 sm:w-64">
                                    <SearchBar
                                        value={search}
                                        onChange={setSearch}
                                        placeholder="Cari nama pemain..."
                                    />
                                </div>
                            </div>

                            {loadingPlayers ? (
                                <div className="rounded-lg border border-gray-200 bg-white px-4 py-8 text-center">
                                    <p className="text-sm text-gray-500">
                                        Memuat data pemain...
                                    </p>
                                </div>
                            ) : playerError ? (
                                <div className="rounded-lg border border-gray-200 bg-white px-4 py-8 text-center">
                                    <p className="text-sm text-red-600">
                                        {playerError}
                                    </p>
                                </div>
                            ) : filteredPlayers.length === 0 ? (
                                <div className="rounded-lg border border-gray-200 bg-white px-4 py-8 text-center sm:py-10">
                                    <h2 className="text-sm font-bold text-[#344035]">
                                        PEMAIN TIDAK DITEMUKAN
                                    </h2>
                                    <p className="mt-2 text-xs text-gray-500">
                                        Data pemain belum tersedia.
                                    </p>
                                </div>
                            ) : (
                                <div className="min-w-0">
                                    <TournamentPlayerTable
                                        players={filteredPlayers}
                                    />
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === "DRAW" && (
                        <div className="min-w-0">
                            <CategoryTabs
                                categories={categories}
                                activeCategory={drawCategory}
                                onChange={(value) => {
                                    setDrawCategory(value);
                                    setDrawAgeCategory("All");
                                }}
                            />

                            {drawAgeCategories.length > 0 ? (
                                <div className="mt-4 flex flex-wrap gap-2">
                                    {drawAgeCategories.map((age) => (
                                        <button
                                            key={age}
                                            onClick={() =>
                                                setDrawAgeCategory(age)
                                            }
                                            className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${drawAgeCategory === age
                                                    ? "border-[#344035] bg-[#344035] text-white"
                                                    : "border-[#d5ddd7] bg-white text-[#344035] hover:bg-[#f5faf5]"
                                                }`}
                                        >
                                            {age}
                                        </button>
                                    ))}
                                </div>
                            ) : (
                                <div className="mt-4 rounded-lg border border-gray-200 bg-white px-4 py-6 text-center">
                                    <p className="text-sm text-gray-500">
                                        Belum ada kelas untuk sektor ini.
                                    </p>
                                </div>
                            )}

                            {drawAgeCategories.length > 0 && (
                                <div className="mt-4 min-w-0">
                                    <TournamentDraw
                                        tournament={tournament}
                                        category={drawCategory}
                                        ageCategory={drawAgeCategory}
                                    />
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === "MATCHES" && (
                        <div className="min-w-0">
                            <TournamentMatches tournament={tournament} />
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}