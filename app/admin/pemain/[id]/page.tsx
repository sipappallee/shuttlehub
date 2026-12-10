"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Trophy, Medal } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { getPlayers, PlayerApi } from "@/lib/player-api";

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

const formatPoin = (poin: number) =>
    new Intl.NumberFormat("id-ID").format(poin);

const formatTanggal = (tanggal: string | null) => {
    if (!tanggal) return "-";

    return new Date(tanggal).toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Jakarta",
    });
};

function InfoItem({
    label,
    value,
}: {
    label: string;
    value: string | number;
}) {
    return (
        <div className="min-w-0">
            <p className="text-[11px] text-[#849084] sm:text-xs">
                {label}
            </p>
            <p className="mt-1 break-words text-sm font-medium text-[#293d30]">
                {value || "-"}
            </p>
        </div>
    );
}

function DetailPlayerCard({
    title,
    player,
}: {
    title: string;
    player: PlayerApi;
}) {
    return (
        <section className="min-w-0 overflow-hidden rounded-xl border border-[#e1e6dc] bg-white">
            <div className="border-b border-[#e1e6dc] px-4 py-3.5 sm:px-5 sm:py-4">
                <h2 className="text-sm font-semibold text-[#293d30] sm:text-base">
                    {title}
                </h2>
            </div>

            <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-5">
                <img
                    src={getFotoUrl(player.gambar_diri)}
                    alt={player.nama}
                    onError={(e) => {
                        e.currentTarget.src = "/foto/player.jpg";
                    }}
                    className="h-20 w-20 shrink-0 rounded-xl border border-[#e1e6dc] object-cover sm:h-24 sm:w-24"
                />

                <div className="grid min-w-0 flex-1 grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
                    <InfoItem label="Nama Lengkap" value={player.nama} />
                    <InfoItem label="NIK" value={player.nik || "-"} />
                    <InfoItem label="Sektor" value={player.sektor} />
                </div>
            </div>
        </section>
    );
}

function StatCard({
    label,
    value,
    description,
    icon: Icon,
    iconColor,
}: {
    label: string;
    value: string | number;
    description: string;
    icon: typeof Medal;
    iconColor: string;
}) {
    return (
        <div className="min-w-0 rounded-xl border border-[#e1e6dc] bg-white p-3.5 sm:p-5">
            <div className="flex items-start justify-between gap-2">
                <p className="min-w-0 text-xs font-medium text-[#667366] sm:text-sm">
                    {label}
                </p>

                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:h-10 sm:w-10 ${iconColor}`}>
                    <Icon size={17} strokeWidth={1.8} className="sm:hidden" />
                    <Icon size={20} strokeWidth={1.8} className="hidden sm:block" />
                </div>
            </div>

            <p className="mt-3 break-words text-xl font-semibold tracking-tight text-[#293d30] sm:mt-4 sm:text-2xl">
                {value}
            </p>

            <p className="mt-1 text-[10px] text-[#667366] sm:text-xs">
                {description}
            </p>
        </div>
    );
}

const categories = [
    "Tunggal Putra",
    "Tunggal Putri",
    "Ganda Putra",
    "Ganda Putri",
    "Ganda Campuran",
];

function getRankingEntries(data: PlayerApi[]) {
    const groups = new Map<string, PlayerApi[]>();

    data.forEach((item) => {
        const isDoubles =
            item.sektor.startsWith("Ganda") &&
            item.pendaftaran_id !== null;

        const key = isDoubles
            ? `${item.pendaftaran_id}-${item.sektor}`
            : `player-${item.id}`;

        const group = groups.get(key) || [];
        group.push(item);
        groups.set(key, group);
    });

    const entries = Array.from(groups.values()).map((group) => ({
        memberIds: group.map((item) => item.id),
        sektor: group[0].sektor.trim(),
        points: Number(group[0].point) || 0,
        rank: 0,
    }));

    categories.forEach((category) => {
        const players = entries
            .filter((entry) => entry.sektor === category)
            .sort((a, b) => b.points - a.points);

        let rank = 0;
        let previousPoints: number | null = null;

        players.forEach((entry, index) => {
            if (entry.points !== previousPoints) {
                rank = index + 1;
                previousPoints = entry.points;
            }

            entry.rank = rank;
        });
    });

    return entries;
}

export default function DetailPemainPage() {
    const params = useParams<{ id: string }>();
    const router = useRouter();

    const [player, setPlayer] = useState<PlayerApi | null>(null);
    const [pasangan, setPasangan] = useState<PlayerApi | null>(null);
    const [loading, setLoading] = useState(true);
    const [ranking, setRanking] = useState(0);
    const [error, setError] = useState("");

    useEffect(() => {
        async function fetchPlayer() {
            try {
                setLoading(true);
                setError("");

                const data = await getPlayers();
                const rankingEntries = getRankingEntries(data);
                const selectedPlayer = data.find(
                    (item) => item.id === Number(params.id)
                );

                if (!selectedPlayer) {
                    setError("Data pemain tidak ditemukan.");
                    return;
                }

                setPlayer(selectedPlayer);

                const selectedEntry = rankingEntries.find((entry) =>
                    entry.memberIds.includes(selectedPlayer.id)
                );

                setRanking(selectedEntry?.rank ?? 0);

                const isGanda = [
                    "Ganda Putra",
                    "Ganda Putri",
                    "Ganda Campuran",
                ].includes(selectedPlayer.sektor);

                if (isGanda && selectedPlayer.pendaftaran_id != null) {
                    const partner = data.find(
                        (item) =>
                            item.id !== selectedPlayer.id &&
                            item.pendaftaran_id === selectedPlayer.pendaftaran_id
                    );

                    setPasangan(partner || null);
                } else {
                    setPasangan(null);
                }
            } catch (error) {
                console.error("Gagal mengambil detail pemain:", error);
                setError("Gagal mengambil data pemain. Silakan coba lagi.");
            } finally {
                setLoading(false);
            }
        }

        fetchPlayer();
    }, [params.id]);

    if (loading) {
        return (
            <AdminLayout title="Detail Pemain">
                <div className="flex min-h-[280px] items-center justify-center sm:min-h-[350px]">
                    <p className="text-xs text-[#667366] sm:text-sm">
                        Memuat data pemain...
                    </p>
                </div>
            </AdminLayout>
        );
    }

    if (error || !player) {
        return (
            <AdminLayout title="Detail Pemain">
                <div className="mx-auto w-full min-w-0 max-w-7xl space-y-5 pb-8 sm:space-y-6 sm:pb-10">
                    <button
                        onClick={() => router.back()}
                        className="inline-flex items-center gap-2 text-xs font-medium text-[#667366] transition hover:text-[#293d30] sm:text-sm"
                    >
                        <ArrowLeft size={16} />
                        Kembali
                    </button>

                    <div className="rounded-xl border border-[#e1e6dc] bg-white px-4 py-10 text-center sm:px-5 sm:py-12">
                        <p className="text-xs text-red-500 sm:text-sm">
                            {error || "Data pemain tidak ditemukan."}
                        </p>
                    </div>
                </div>
            </AdminLayout>
        );
    }

    const isGanda = [
        "Ganda Putra",
        "Ganda Putri",
        "Ganda Campuran",
    ].includes(player.sektor);

    return (
        <AdminLayout title="Detail Pemain">
            <div className="mx-auto w-full min-w-0 max-w-7xl space-y-5 pb-8 sm:space-y-7 sm:pb-10">
                <header className="min-w-0">
                    <button
                        type="button"
                        onClick={() => router.back()}
                        className="mb-3 inline-flex items-center gap-2 text-xs text-[#667366] transition hover:text-[#426448] sm:mb-4 sm:text-sm"
                    >
                        <ArrowLeft size={16} />
                        Kembali
                    </button>

                    <div>
                        <h1 className="text-xl font-semibold tracking-tight text-[#293d30] sm:text-2xl">
                            Detail Pemain
                        </h1>
                        <p className="mt-1 text-xs leading-relaxed text-[#667366] sm:text-sm">
                            Informasi lengkap atlet yang terdaftar di ShuttleHub.
                        </p>
                    </div>
                </header>

                <section className="grid grid-cols-2 gap-3 sm:gap-4">
                    <StatCard
                        label="Ranking Pemain"
                        value={ranking > 0 ? `#${ranking}` : "-"}
                        description="Peringkat pemain saat ini"
                        icon={Medal}
                        iconColor="bg-[#f3ebdd] text-[#92713b]"
                    />

                    <StatCard
                        label="Total Poin"
                        value={formatPoin(player.point ?? 0)}
                        description="Akumulasi poin pemain"
                        icon={Trophy}
                        iconColor="bg-[#e6efe5] text-[#426448]"
                    />
                </section>

                <div className="min-w-0 space-y-3 sm:space-y-4">
                    <DetailPlayerCard
                        title="Detail Pemain 1"
                        player={player}
                    />

                    {isGanda && pasangan && (
                        <DetailPlayerCard
                            title="Detail Pemain 2"
                            player={pasangan}
                        />
                    )}

                    {isGanda && !pasangan && (
                        <section className="rounded-xl border border-[#e1e6dc] bg-white p-4 sm:p-5">
                            <h2 className="text-sm font-semibold text-[#293d30] sm:text-base">
                                Detail Pemain 2
                            </h2>
                            <p className="mt-3 text-xs text-[#849084] sm:text-sm">
                                Data pemain kedua belum tersedia.
                            </p>
                        </section>
                    )}
                </div>

                <section className="min-w-0 overflow-hidden rounded-xl border border-[#e1e6dc] bg-white">
                    <div className="border-b border-[#e1e6dc] px-4 py-3.5 sm:px-5 sm:py-4">
                        <h2 className="text-sm font-semibold text-[#293d30] sm:text-base">
                            Riwayat Turnamen
                        </h2>
                        <p className="mt-1 text-[11px] text-[#667366] sm:text-xs">
                            Daftar turnamen yang pernah diikuti pemain.
                        </p>
                    </div>

                    {player.riwayat_turnamen ? (
                        <div className="w-full overflow-x-auto">
                            <table className="w-full min-w-[750px] text-left text-xs sm:text-sm">
                                <thead className="bg-[#edf3ea] text-[11px] text-[#667366] sm:text-xs">
                                    <tr>
                                        <th className="px-4 py-3 font-semibold sm:px-5 sm:py-3.5">
                                            Turnamen
                                        </th>
                                        <th className="px-4 py-3 font-semibold sm:px-5 sm:py-3.5">
                                            Tanggal
                                        </th>
                                        <th className="px-4 py-3 font-semibold sm:px-5 sm:py-3.5">
                                            Sektor
                                        </th>
                                        <th className="px-4 py-3 font-semibold sm:px-5 sm:py-3.5">
                                            Tanggal Daftar
                                        </th>
                                        <th className="px-4 py-3 font-semibold sm:px-5 sm:py-3.5">
                                            Status
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>
                                    <tr className="border-t border-[#e1e6dc]">
                                        <td className="px-4 py-3.5 font-medium text-[#293d30] sm:px-5 sm:py-4">
                                            {player.riwayat_turnamen.nama_turnamen}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3.5 text-[#667366] sm:px-5 sm:py-4">
                                            {formatTanggal(
                                                player.riwayat_turnamen.tanggal_mulai
                                            )}
                                            {" - "}
                                            {formatTanggal(
                                                player.riwayat_turnamen.tanggal_berakhir
                                            )}
                                        </td>

                                        <td className="px-4 py-3.5 text-[#526453] sm:px-5 sm:py-4">
                                            {player.riwayat_turnamen.sektor}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3.5 text-[#667366] sm:px-5 sm:py-4">
                                            {formatTanggal(
                                                player.riwayat_turnamen.tanggal_daftar
                                            )}
                                        </td>

                                        <td className="px-4 py-3.5 sm:px-5 sm:py-4">
                                            <span className="inline-flex rounded-full bg-[#e6efe5] px-2.5 py-1 text-[10px] font-medium capitalize text-[#426448] sm:px-3 sm:text-xs">
                                                {player.riwayat_turnamen.status_pendaftaran}
                                            </span>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="px-4 py-8 text-center sm:px-5 sm:py-10">
                            <p className="text-xs text-[#849084] sm:text-sm">
                                Belum ada riwayat turnamen.
                            </p>
                        </div>
                    )}
                </section>
            </div>
        </AdminLayout>
    );
}