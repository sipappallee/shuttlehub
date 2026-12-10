"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CalendarDays, Clock, MapPin, Trophy, UserRound, Users, Loader2, ShieldCheck } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";

type Peserta = {
    nama_lengkap?: string;
    nama_panggilan?: string;
    urutan_pemain?: number;
    foto_peserta?: string;
};

type Pertandingan = {
    id: number;
    kelas_turnamen_id: {
        sektor: string;
        kategori_usia: string;
    };
    turnamen?: { nama: string };
    lapangan_id: { nama_lapangan: string } | null;
    peserta1: Peserta[];
    peserta2: Peserta[];
    babak: string;
    nomor_pertandingan: number;
    tanggal_pertandingan: string | null;
    waktu_pertandingan: string | null;
    status_pertandingan: string;
    penugasan_wasit: {
        id: number;
        nama?: string;
        wasit_id: number;
        peran: string;
    }[];
    game_pertandingan: {
        id: number;
        nomor_game: number;
        skor_peserta1: number;
        skor_peserta2: number;
    }[];
};

const statusMap: Record<string, string> = {
    belum_dimulai: "Belum Dimulai",
    berlangsung: "Berlangsung",
    selesai: "Selesai",
    ditunda: "Ditunda",
    dibatalkan: "Dibatalkan",
};

const peranMap: Record<string, string> = {
    wasit_utama: "Wasit Utama",
    service_judge: "Service Judge",
    hakim_garis: "Hakim Garis",
};

function formatPeserta(peserta: Peserta[] = []) {
    return peserta.length
        ? [...peserta]
            .sort(
                (a, b) =>
                    (a.urutan_pemain ?? 0) - (b.urutan_pemain ?? 0)
            )
            .map(
                (p) =>
                    p.nama_panggilan || p.nama_lengkap || "Peserta"
            )
            .join(" & ")
        : "Belum ditentukan";
}

function formatTanggal(tanggal: string | null) {
    if (!tanggal) return "-";

    return new Date(tanggal).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
}

function getFoto(foto?: string) {
    if (!foto) return "/foto/player.png";

    const url = foto.startsWith("http")
        ? foto
        : `${API_URL}${foto}`;

    return url.replace(
        "/dokumen-peserta/foto_peserta-",
        "/foto-peserta/foto_peserta-"
    );
}

function getStatusStyle(status: string) {
    switch (status) {
        case "berlangsung":
            return "border-blue-200 bg-blue-50 text-blue-700";
        case "selesai":
            return "border-[#c9d6c6] bg-[#e6efe5] text-[#426448]";
        case "ditunda":
            return "border-amber-200 bg-amber-50 text-amber-700";
        case "dibatalkan":
            return "border-red-200 bg-red-50 text-red-700";
        default:
            return "border-[#e1e6dc] bg-[#f3f6f1] text-[#667366]";
    }
}

export default function DetailPertandinganPage() {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();

    const [data, setData] = useState<Pertandingan | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function fetchDetail() {
            try {
                const response = await fetch(
                    `${API_URL}/pertandingan/${id}`,
                    {
                        headers: {
                            Authorization: `Bearer ${localStorage.getItem(
                                "token_admin"
                            )}`,
                        },
                        cache: "no-store",
                    }
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(
                        result.message || "Gagal mengambil data"
                    );
                }

                setData(result.data);
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Terjadi kesalahan"
                );
            } finally {
                setLoading(false);
            }
        }

        fetchDetail();
    }, [id]);

    if (loading) {
        return (
            <AdminLayout title="Detail Pertandingan">
                <div className="flex min-h-[300px] items-center justify-center sm:min-h-[400px]">
                    <Loader2
                        className="animate-spin text-[#426448]"
                        size={30}
                    />
                </div>
            </AdminLayout>
        );
    }

    if (error || !data) {
        return (
            <AdminLayout title="Detail Pertandingan">
                <div className="mx-auto w-full max-w-7xl rounded-xl border border-red-200 bg-red-50 p-5 text-center sm:p-8">
                    <p className="break-words text-sm text-red-700">
                        {error || "Data pertandingan tidak ditemukan"}
                    </p>

                    <button
                        onClick={() => router.back()}
                        className="mt-4 rounded-lg bg-[#344035] px-4 py-2 text-sm text-white transition hover:bg-[#253027]"
                    >
                        Kembali
                    </button>
                </div>
            </AdminLayout>
        );
    }

    const peserta1 = formatPeserta(data.peserta1);
    const peserta2 = formatPeserta(data.peserta2);

    const games = [...(data.game_pertandingan || [])].sort(
        (a, b) => a.nomor_game - b.nomor_game
    );

    const terakhir = games[games.length - 1];

    const info = [
        {
            icon: CalendarDays,
            label: "Tanggal",
            value: formatTanggal(data.tanggal_pertandingan),
        },
        {
            icon: Clock,
            label: "Waktu",
            value: data.waktu_pertandingan || "-",
        },
        {
            icon: MapPin,
            label: "Lapangan",
            value:
                data.lapangan_id?.nama_lapangan ||
                "Belum ditentukan",
        },
    ];

    return (
        <AdminLayout title="Detail Pertandingan">
            <div className="mx-auto w-full min-w-0 max-w-7xl space-y-5 pb-8 sm:space-y-7 sm:pb-10">
                <header className="min-w-0">
                    <Link
                        href="/admin/pertandingan"
                        className="mb-3 inline-flex items-center gap-2 text-xs text-[#667366] transition hover:text-[#293d30] sm:text-sm"
                    >
                        <ArrowLeft size={16} />
                        Kembali
                    </Link>

                    <h1 className="text-xl font-semibold tracking-tight text-[#293d30] sm:text-2xl">
                        Detail Pertandingan
                    </h1>

                    <p className="mt-1 text-xs text-[#667366] sm:text-sm">
                        Informasi lengkap pertandingan dan hasil pertandingan.
                    </p>
                </header>

                <div className="overflow-hidden rounded-xl border border-[#e1e6dc] bg-white">
                    <div className="flex flex-col gap-3 border-b border-[#e1e6dc] bg-[#edf3ea] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                        <div className="min-w-0">
                            <h2 className="text-[10px] font-medium uppercase tracking-wider text-[#667366] sm:text-xs">
                                {data.kelas_turnamen_id?.sektor}{" "}
                                {data.kelas_turnamen_id?.kategori_usia}
                            </h2>

                            <p className="mt-1 break-words text-base font-semibold text-[#293d30] sm:text-lg">
                                {data.turnamen?.nama || "Turnamen"}
                            </p>

                            <p className="mt-1 text-xs text-[#667366] sm:text-sm">
                                {data.babak} - Pertandingan{" "}
                                {data.nomor_pertandingan}
                            </p>
                        </div>

                        <span
                            className={`w-fit rounded-full border px-3 py-1.5 text-[10px] font-semibold sm:px-4 sm:py-2 sm:text-xs ${getStatusStyle(
                                data.status_pertandingan
                            )}`}
                        >
                            {statusMap[data.status_pertandingan] ||
                                data.status_pertandingan}
                        </span>
                    </div>

                    <div className="px-3 py-7 sm:px-8 sm:py-10">
                        <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:gap-8">
                            <div className="min-w-0 text-center">
                                <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2">
                                    {data.peserta1?.length ? (
                                        [...data.peserta1]
                                            .sort(
                                                (a, b) =>
                                                    (a.urutan_pemain ?? 0) -
                                                    (b.urutan_pemain ?? 0)
                                            )
                                            .map((pemain, index) => (
                                                <img
                                                    key={index}
                                                    src={getFoto(
                                                        pemain.foto_peserta
                                                    )}
                                                    alt={
                                                        pemain.nama_panggilan ||
                                                        "Pemain"
                                                    }
                                                    className="h-10 w-10 rounded-full border border-[#e1e6dc] bg-[#f3f6f1] object-cover sm:h-20 sm:w-20"
                                                />
                                            ))
                                    ) : (
                                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e6efe5] sm:h-20 sm:w-20">
                                            <Users
                                                size={20}
                                                className="text-[#648267] sm:h-7 sm:w-7"
                                            />
                                        </div>
                                    )}
                                </div>

                                <p className="mt-3 break-words text-xs font-semibold leading-snug text-[#293d30] sm:mt-4 sm:text-base">
                                    {peserta1}
                                </p>
                            </div>

                            <div className="min-w-[65px] text-center sm:min-w-[100px]">
                                {terakhir ? (
                                    <>
                                        <div className="flex items-center justify-center gap-1 sm:gap-3">
                                            <span className="text-2xl font-semibold text-[#293d30] sm:text-4xl">
                                                {terakhir.skor_peserta1}
                                            </span>

                                            <span className="text-base text-[#aab3a8] sm:text-lg">
                                                :
                                            </span>

                                            <span className="text-2xl font-semibold text-[#293d30] sm:text-4xl">
                                                {terakhir.skor_peserta2}
                                            </span>
                                        </div>

                                        <p className="mt-2 text-[9px] font-medium uppercase tracking-wider text-[#849084] sm:text-[10px]">
                                            Game {terakhir.nomor_game}
                                        </p>
                                    </>
                                ) : (
                                    <span className="inline-flex rounded-lg bg-[#edf3ea] px-3 py-2 text-xs font-semibold text-[#426448] sm:px-4 sm:text-sm">
                                        VS
                                    </span>
                                )}
                            </div>

                            <div className="min-w-0 text-center">
                                <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2">
                                    {data.peserta2?.length ? (
                                        [...data.peserta2]
                                            .sort(
                                                (a, b) =>
                                                    (a.urutan_pemain ?? 0) -
                                                    (b.urutan_pemain ?? 0)
                                            )
                                            .map((pemain, index) => (
                                                <img
                                                    key={index}
                                                    src={getFoto(
                                                        pemain.foto_peserta
                                                    )}
                                                    alt={
                                                        pemain.nama_panggilan ||
                                                        "Pemain"
                                                    }
                                                    className="h-10 w-10 rounded-full border border-[#e1e6dc] bg-[#f3f6f1] object-cover sm:h-20 sm:w-20"
                                                />
                                            ))
                                    ) : (
                                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e6efe5] sm:h-20 sm:w-20">
                                            <Users
                                                size={20}
                                                className="text-[#648267] sm:h-7 sm:w-7"
                                            />
                                        </div>
                                    )}
                                </div>

                                <p className="mt-3 break-words text-xs font-semibold leading-snug text-[#293d30] sm:mt-4 sm:text-base">
                                    {peserta2}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
                    {info.map((item) => {
                        const Icon = item.icon;

                        return (
                            <div
                                key={item.label}
                                className="min-w-0 rounded-xl border border-[#e1e6dc] bg-white p-4 transition hover:border-[#c9d6c6] sm:p-5"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#e6efe5] sm:h-10 sm:w-10">
                                        <Icon
                                            size={18}
                                            className="text-[#426448]"
                                        />
                                    </div>

                                    <div className="min-w-0">
                                        <p className="text-[10px] text-[#849084] sm:text-xs">
                                            {item.label}
                                        </p>

                                        <p className="mt-1 break-words text-xs font-semibold text-[#293d30] sm:text-sm">
                                            {item.value}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="min-w-0 overflow-hidden rounded-xl border border-[#e1e6dc] bg-white">
                    <div className="flex items-center justify-between gap-3 border-b border-[#e1e6dc] px-4 py-4 sm:px-6 sm:py-5">
                        <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#e6efe5] sm:h-10 sm:w-10">
                                <Trophy
                                    size={19}
                                    className="text-[#426448]"
                                />
                            </div>

                            <div className="min-w-0">
                                <h2 className="text-sm font-semibold text-[#293d30] sm:text-base">
                                    Hasil Setiap Game
                                </h2>

                                <p className="mt-1 text-[10px] text-[#849084] sm:text-xs">
                                    Rincian skor pertandingan
                                </p>
                            </div>
                        </div>

                        <span className="shrink-0 rounded-lg bg-[#edf3ea] px-2.5 py-1.5 text-[10px] font-semibold text-[#426448] sm:px-3 sm:text-xs">
                            {games.length} Game
                        </span>
                    </div>

                    {games.length ? (
                        <div className="w-full overflow-x-auto">
                            <table className="w-full min-w-[480px] text-xs sm:text-sm">
                                <thead>
                                    <tr className="bg-[#edf3ea] text-[10px] text-[#667366] sm:text-xs">
                                        <th className="px-4 py-3 text-left font-medium sm:px-5 sm:py-4">
                                            Game
                                        </th>

                                        <th className="max-w-[180px] px-4 py-3 text-center font-medium sm:px-5 sm:py-4">
                                            <span className="block truncate">
                                                {peserta1}
                                            </span>
                                        </th>

                                        <th className="max-w-[180px] px-4 py-3 text-center font-medium sm:px-5 sm:py-4">
                                            <span className="block truncate">
                                                {peserta2}
                                            </span>
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-[#e1e6dc]">
                                    {games.map((game) => (
                                        <tr
                                            key={game.id}
                                            className="transition hover:bg-[#f8faf7]"
                                        >
                                            <td className="px-4 py-3 font-semibold text-[#293d30] sm:px-5 sm:py-4">
                                                Game {game.nomor_game}
                                            </td>

                                            <td className="px-4 py-3 text-center sm:px-5 sm:py-4">
                                                <span
                                                    className={`inline-flex min-w-9 justify-center rounded-lg px-3 py-1.5 font-semibold sm:py-2 ${game.skor_peserta1 >
                                                            game.skor_peserta2
                                                            ? "bg-[#e6efe5] text-[#426448]"
                                                            : "bg-[#f3f6f1] text-[#667366]"
                                                        }`}
                                                >
                                                    {game.skor_peserta1}
                                                </span>
                                            </td>

                                            <td className="px-4 py-3 text-center sm:px-5 sm:py-4">
                                                <span
                                                    className={`inline-flex min-w-9 justify-center rounded-lg px-3 py-1.5 font-semibold sm:py-2 ${game.skor_peserta2 >
                                                            game.skor_peserta1
                                                            ? "bg-[#e6efe5] text-[#426448]"
                                                            : "bg-[#f3f6f1] text-[#667366]"
                                                        }`}
                                                >
                                                    {game.skor_peserta2}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="px-4 py-10 text-center sm:px-5 sm:py-12">
                            <Trophy
                                size={28}
                                className="mx-auto text-[#aab3a8]"
                            />

                            <p className="mt-3 text-xs text-[#849084] sm:text-sm">
                                Belum ada skor pertandingan
                            </p>
                        </div>
                    )}
                </div>

                <div className="min-w-0 overflow-hidden rounded-xl border border-[#e1e6dc] bg-white">
                    <div className="flex items-center gap-3 border-b border-[#e1e6dc] px-4 py-4 sm:px-6 sm:py-5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#e6efe5] sm:h-10 sm:w-10">
                            <ShieldCheck
                                size={19}
                                className="text-[#426448]"
                            />
                        </div>

                        <div className="min-w-0">
                            <h2 className="text-sm font-semibold text-[#293d30] sm:text-base">
                                Petugas Pertandingan
                            </h2>

                            <p className="mt-1 text-[10px] text-[#849084] sm:text-xs">
                                Wasit yang bertugas dalam pertandingan
                            </p>
                        </div>
                    </div>

                    {data.penugasan_wasit?.length ? (
                        <div className="w-full overflow-x-auto">
                            <table className="w-full min-w-[520px] text-xs sm:text-sm">
                                <thead>
                                    <tr className="bg-[#edf3ea] text-left text-[10px] text-[#667366] sm:text-xs">
                                        <th className="px-4 py-3 font-medium sm:px-5">
                                            No.
                                        </th>

                                        <th className="px-4 py-3 font-medium sm:px-5">
                                            Nama Wasit
                                        </th>

                                        <th className="px-4 py-3 font-medium sm:px-5">
                                            ID Wasit
                                        </th>

                                        <th className="px-4 py-3 font-medium sm:px-5">
                                            Peran
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-[#e1e6dc]">
                                    {data.penugasan_wasit.map(
                                        (wasit, index) => (
                                            <tr
                                                key={wasit.id}
                                                className="transition hover:bg-[#f8faf7]"
                                            >
                                                <td className="px-4 py-3 text-[#849084] sm:px-5 sm:py-4">
                                                    {index + 1}
                                                </td>

                                                <td className="px-4 py-3 font-semibold text-[#293d30] sm:px-5 sm:py-4">
                                                    <div className="flex items-center gap-2">
                                                        <UserRound
                                                            size={16}
                                                            className="shrink-0 text-[#648267]"
                                                        />

                                                        <span>
                                                            {wasit.nama ||
                                                                `Wasit ID ${wasit.wasit_id}`}
                                                        </span>
                                                    </div>
                                                </td>

                                                <td className="px-4 py-3 text-[#667366] sm:px-5 sm:py-4">
                                                    {wasit.wasit_id}
                                                </td>

                                                <td className="px-4 py-3 sm:px-5 sm:py-4">
                                                    <span className="font-medium text-[#426448]">
                                                        {peranMap[
                                                            wasit.peran
                                                        ] || wasit.peran}
                                                    </span>
                                                </td>
                                            </tr>
                                        )
                                    )}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p className="px-4 py-10 text-center text-xs text-[#849084] sm:text-sm">
                            Belum ada wasit yang ditugaskan
                        </p>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}