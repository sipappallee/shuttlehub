"use client";

import { useEffect, useState } from "react";
import { Users, Trophy, Medal } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import PemainTable, { Player } from "@/components/admin/pemain/PemainTable";
import { getPlayers, PlayerApi } from "@/lib/player-api";

const formatPoin = (poin: number) =>
    new Intl.NumberFormat("id-ID").format(poin);

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";

const getFotoUrl = (foto: string | null) => {
    if (!foto) return "/foto/player.jpg";
    if (foto.startsWith("http")) return foto;

    const fotoPublik = foto.replace(
        "/dokumen-peserta/",
        "/foto-peserta/"
    );

    return `${API_URL}${fotoPublik.startsWith("/") ? "" : "/"}${fotoPublik}`;
};

export default function PlayersPage() {
    const [players, setPlayers] = useState<Player[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const sectorLabels: Record<string, string> = {
        "Tunggal Putra": "Tunggal Putra",
        "Tunggal Putri": "Tunggal Putri",
        "Ganda Putra": "Ganda Putra",
        "Ganda Putri": "Ganda Putri",
        "Ganda Campuran": "Ganda Campuran",
    };

    useEffect(() => {
        async function fetchPlayers() {
            try {
                setLoading(true);
                setError("");

                const data: PlayerApi[] = await getPlayers();

                const formattedPlayers: Player[] = [];
                const kelompokGanda = new Map<number, PlayerApi[]>();
                const pemainSudahDitampilkan = new Set<number>();

                data.forEach((player) => {
                    const isGanda = [
                        "Ganda Putra",
                        "Ganda Putri",
                        "Ganda Campuran",
                    ].includes(player.sektor);

                    if (isGanda && player.pendaftaran_id != null) {
                        const pasangan =
                            kelompokGanda.get(player.pendaftaran_id) || [];

                        pasangan.push(player);
                        kelompokGanda.set(
                            player.pendaftaran_id,
                            pasangan
                        );
                    } else {
                        if (pemainSudahDitampilkan.has(player.id)) return;

                        pemainSudahDitampilkan.add(player.id);

                        formattedPlayers.push({
                            id: player.id,
                            nama: player.nama,
                            nik: player.nik || "",
                            sektor:
                                sectorLabels[player.sektor] ||
                                player.sektor ||
                                "-",
                            ranking: player.rank ?? 0,
                            poin: player.point ?? 0,
                            foto: getFotoUrl(player.gambar_diri),
                        });
                    }
                });

                kelompokGanda.forEach((pasangan) => {
                    const pemainPertama = pasangan[0];
                    const pemainKedua = pasangan[1];

                    if (pemainSudahDitampilkan.has(pemainPertama.id)) {
                        return;
                    }

                    pemainSudahDitampilkan.add(pemainPertama.id);

                    if (pemainKedua) {
                        pemainSudahDitampilkan.add(pemainKedua.id);
                    }

                    formattedPlayers.push({
                        id: pemainPertama.id,
                        nama: pemainPertama.nama,
                        namaPasangan: pemainKedua?.nama,
                        nik: pemainPertama.nik || "",
                        nikPasangan: pemainKedua?.nik || "",
                        sektor:
                            sectorLabels[pemainPertama.sektor] ||
                            pemainPertama.sektor ||
                            "-",
                        ranking: pemainPertama.rank ?? 0,
                        poin: pemainPertama.point ?? 0,
                        foto: getFotoUrl(pemainPertama.gambar_diri),
                        fotoPasangan: getFotoUrl(
                            pemainKedua?.gambar_diri ?? null
                        ),
                    });
                });

                setPlayers(formattedPlayers);
            } catch (error) {
                console.error("Gagal mengambil data pemain:", error);
                setError(
                    "Gagal mengambil data pemain. Silakan coba lagi."
                );
            } finally {
                setLoading(false);
            }
        }

        fetchPlayers();
    }, []);

    const totalPoin = players.reduce(
        (total, player) => total + player.poin,
        0
    );

    const totalTunggal = players.filter(
        (player) =>
            player.sektor === "Tunggal Putra" ||
            player.sektor === "Tunggal Putri" ||
            player.sektor === "MS" ||
            player.sektor === "WS"
    ).length;

    const totalGanda = players.filter(
        (player) =>
            player.sektor === "Ganda Putra" ||
            player.sektor === "Ganda Putri" ||
            player.sektor === "Ganda Campuran" ||
            player.sektor === "MD" ||
            player.sektor === "WD" ||
            player.sektor === "XD"
    ).length;

    const statistics = [
        {
            label: "Total Pemain",
            value: players.length,
            description: "Seluruh atlet terdaftar",
            Icon: Users,
            iconBg: "bg-[#E8F0E7]",
            iconColor: "text-[#426448]",
        },
        {
            label: "Pemain Tunggal",
            value: totalTunggal,
            description: "Kategori pertandingan tunggal",
            Icon: Trophy,
            iconBg: "bg-[#EEF1E8]",
            iconColor: "text-[#78834A]",
        },
        {
            label: "Pemain Ganda",
            value: totalGanda,
            description: "Kategori pertandingan ganda",
            Icon: Medal,
            iconBg: "bg-[#F1ECE2]",
            iconColor: "text-[#A17B3F]",
        },
        {
            label: "Total Poin",
            value: formatPoin(totalPoin),
            description: "Akumulasi poin pemain",
            Icon: Trophy,
            iconBg: "bg-[#E8EEF0]",
            iconColor: "text-[#527681]",
        },
    ];

    return (
        <AdminLayout title="Kelola Pemain">
            <div className="mx-auto w-full min-w-0 max-w-7xl space-y-6 pb-8 sm:space-y-8 sm:pb-10">
                <div className="min-w-0">
                    <h1 className="text-xl font-bold text-[#263B2D] sm:text-2xl">
                        Kelola Pemain
                    </h1>

                    <p className="mt-1 text-xs leading-relaxed text-[#788478] sm:text-sm">
                        Kelola dan pantau data atlet badminton yang terdaftar
                        di ShuttleHub.
                    </p>
                </div>

                <section className="min-w-0">
                    <div className="mb-3 sm:mb-4">
                        <h2 className="text-sm font-semibold text-[#263B2D] sm:text-base">
                            Ringkasan Pemain
                        </h2>

                        <p className="mt-1 text-xs leading-relaxed text-[#849084] sm:text-sm">
                            Informasi keseluruhan pemain berdasarkan kategori
                            dan poin.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                        {statistics.map((item) => {
                            const Icon = item.Icon;

                            return (
                                <div
                                    key={item.label}
                                    className="min-w-0 rounded-xl border border-[#E1E6DC] bg-white p-3.5 transition-shadow hover:shadow-sm sm:p-5"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <p className="min-w-0 text-xs font-medium leading-relaxed text-[#788478] sm:text-sm">
                                            {item.label}
                                        </p>

                                        <div
                                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:h-10 sm:w-10 sm:rounded-xl ${item.iconBg} ${item.iconColor}`}
                                        >
                                            <Icon
                                                size={17}
                                                strokeWidth={1.8}
                                                className="sm:hidden"
                                            />
                                            <Icon
                                                size={19}
                                                strokeWidth={1.8}
                                                className="hidden sm:block"
                                            />
                                        </div>
                                    </div>

                                    <p className="mt-3 break-words text-xl font-bold text-[#263B2D] sm:mt-4 sm:text-2xl">
                                        {loading ? "0" : item.value}
                                    </p>

                                    <p className="mt-1 text-[10px] leading-relaxed text-[#9AA397] sm:text-xs">
                                        {item.description}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </section>

                <section className="min-w-0">
                    <div className="mb-3 sm:mb-4">
                        <h2 className="text-sm font-semibold text-[#263B2D] sm:text-base">
                            Daftar Pemain
                        </h2>

                        <p className="mt-1 text-xs leading-relaxed text-[#849084] sm:text-sm">
                            Informasi pemain berdasarkan sektor dan peringkat.
                        </p>
                    </div>

                    {error && !loading ? (
                        <div className="flex min-h-[200px] items-center justify-center rounded-xl border border-[#E1E6DC] bg-white px-4 sm:min-h-[250px] sm:px-5">
                            <p className="text-center text-xs text-red-500 sm:text-sm">
                                {error}
                            </p>
                        </div>
                    ) : (
                        <div className="w-full min-w-0">
                            <PemainTable
                                players={players}
                                isLoading={loading}
                            />
                        </div>
                    )}
                </section>
            </div>
        </AdminLayout>
    );
}