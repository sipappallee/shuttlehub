"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, AlertCircle, CalendarDays, Clock3, MapPin, Trophy, UserRound, Users, FileText } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";

type Peserta = {
    id: number;
    urutan_pemain: number;
    nama_lengkap: string;
    nama_panggilan?: string;
    pendaftaran_id: number;
};

type Game = {
    id: number;
    nomor_game?: number;
    game?: number;
    skor_peserta1?: number;
    skor_peserta2?: number;
    skor1?: number;
    skor2?: number;
};

type RiwayatPelanggaran = {
    id: number;
    pemain_pendaftaran_id: number;
    jenis_pelanggaran: string;
    nomor_game: number;
    waktu: string;
};

type Pertandingan = {
    id: number;
    babak: string;
    tanggal_pertandingan: string;
    waktu_pertandingan: string;
    status_pertandingan: string;
    status_publikasi: string;
    kelas_turnamen_id: {
        sektor: string;
        kategori_usia: string;
    };
    lapangan_id: {
        nama_lapangan: string;
    } | null;
    turnamen: {
        nama: string;
    };
    peserta1: Peserta[];
    peserta2: Peserta[];
    penugasan_wasit: {
        id: number;
        peran: string;
        nama: string;
    }[];
    game_pertandingan: Game[];
    riwayat_pelanggaran: RiwayatPelanggaran[];
};

export default function LiveScoreDetailPage() {
    const params = useParams();
    const id = String(params.id ?? "").trim();

    const [match, setMatch] = useState<Pertandingan | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function fetchDetail() {
            try {
                const token = localStorage.getItem("token_admin");

                const response = await fetch(
                    `${API_URL}/pertandingan/${encodeURIComponent(id)}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                        cache: "no-store",
                    }
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(
                        result.message || "Gagal mengambil detail pertandingan"
                    );
                }

                setMatch(result.data);
            } catch (error) {
                setError(
                    error instanceof Error
                        ? error.message
                        : "Terjadi kesalahan"
                );
            } finally {
                setLoading(false);
            }
        }

        if (id && Number.isFinite(Number(id))) {
            fetchDetail();
        } else {
            setError("ID pertandingan tidak valid.");
            setLoading(false);
        }
    }, [id]);

    const namaPeserta = (peserta: Peserta[]) => {
        if (!peserta || peserta.length === 0) return "-";

        return [...peserta]
            .sort((a, b) => a.urutan_pemain - b.urutan_pemain)
            .map((item) => item.nama_panggilan || item.nama_lengkap)
            .join(" & ");
    };

    const formatTanggal = (tanggal: string) => {
        if (!tanggal) return "-";

        return new Date(tanggal).toLocaleDateString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric",
            timeZone: "Asia/Jakarta",
        });
    };

    const formatWaktu = (waktu: string) => {
        return waktu?.slice(0, 5) || "-";
    };

    const formatTanggalWaktu = (waktu: string) => {
        if (!waktu) return "-";

        return new Date(waktu).toLocaleString("id-ID", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            timeZone: "Asia/Jakarta",
        });
    };

    const statusLabel = (status: string) => {
        const labels: Record<string, string> = {
            belum_dimulai: "Terjadwal",
            berlangsung: "Berlangsung",
            selesai: "Selesai",
            ditunda: "Ditunda",
            dibatalkan: "Dibatalkan",
        };

        return labels[status] || status;
    };

    const statusStyle = (status: string) => {
        const styles: Record<string, string> = {
            belum_dimulai: "bg-[#F3EBDD] text-[#92713B]",
            berlangsung: "bg-[#E6EFE5] text-[#426448]",
            selesai: "bg-[#EDEAE2] text-[#766B52]",
            ditunda: "bg-[#F1F2EF] text-[#667366]",
            dibatalkan: "bg-red-50 text-red-600",
        };

        return styles[status] || "bg-gray-100 text-gray-600";
    };

    const wasitUtama =
        match?.penugasan_wasit?.find(
            (item) => item.peran === "wasit_utama"
        )?.nama || "-";

    const semuaPeserta = [
        ...(match?.peserta1 ?? []),
        ...(match?.peserta2 ?? []),
    ];

    const riwayatPelanggaran = match?.riwayat_pelanggaran ?? [];

    const namaPelanggar = (pendaftaranId: number) => {
        const pemain = semuaPeserta.find(
            (item) => item.pendaftaran_id === pendaftaranId
        );

        return pemain
            ? pemain.nama_panggilan || pemain.nama_lengkap
            : "Pemain tidak ditemukan";
    };

    if (loading) {
        return (
            <AdminLayout title="Detail Live Score">
                <div className="flex min-h-[250px] flex-col items-center justify-center px-4 py-16 sm:min-h-[300px] sm:py-24">
                    <div className="mb-3 h-8 w-8 animate-spin rounded-full border-2 border-[#dce6da] border-t-[#426448]" />
                    <p className="text-center text-xs text-[#667366] sm:text-sm">
                        Memuat detail pertandingan...
                    </p>
                </div>
            </AdminLayout>
        );
    }

    if (error || !match) {
        return (
            <AdminLayout title="Detail Live Score">
                <div className="mx-auto w-full min-w-0 max-w-7xl space-y-5">
                    <div className="rounded-xl border border-red-200 bg-red-50 p-4 sm:p-5">
                        <p className="text-xs leading-relaxed text-red-600 sm:text-sm">
                            {error || "Pertandingan tidak ditemukan."}
                        </p>
                    </div>

                    <Link
                        href="/admin/live-score"
                        className="inline-flex items-center gap-2 text-xs font-medium text-[#426448] transition hover:text-[#293d30] sm:text-sm"
                    >
                        <ArrowLeft size={17} />
                        Kembali ke Live Score
                    </Link>
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout title="Detail Live Score">
            <div className="mx-auto w-full min-w-0 max-w-7xl space-y-6 overflow-hidden pb-8 sm:space-y-8 sm:pb-10">
                <header className="min-w-0">
                    <Link
                        href="/admin/live-score"
                        className="mb-4 inline-flex items-center gap-2 text-xs font-medium text-[#667366] transition hover:text-[#426448] sm:text-sm"
                    >
                        <ArrowLeft size={17} />
                        Kembali
                    </Link>

                    <h1 className="text-xl font-bold tracking-tight text-[#263B2D] sm:text-2xl">
                        Detail Live Score
                    </h1>

                    <p className="mt-1 text-xs leading-relaxed text-[#788478] sm:text-sm">
                        Rincian informasi dan skor pertandingan.
                    </p>
                </header>

                <section className="min-w-0 overflow-hidden rounded-xl border border-[#E1E6DC] bg-white">
                    <div className="flex min-w-0 flex-col justify-between gap-3 border-b border-[#E1E6DC] p-4 sm:flex-row sm:items-start sm:gap-4 sm:p-5">
                        <div className="min-w-0">
                            <div className="mb-2 flex items-center gap-2 text-[10px] font-semibold tracking-wide text-[#667366] sm:text-xs">
                                <Trophy size={15} />
                                INFORMASI PERTANDINGAN
                            </div>

                            <h2 className="break-words text-base font-semibold text-[#293d30] sm:text-xl">
                                {match.turnamen?.nama || "-"}
                            </h2>

                            <p className="mt-1 break-words text-xs leading-relaxed text-[#667366] sm:text-sm">
                                {match.kelas_turnamen_id?.sektor || "-"} ·{" "}
                                {match.kelas_turnamen_id?.kategori_usia || "-"} ·{" "}
                                {match.babak || "-"}
                            </p>
                        </div>

                        <span
                            className={`w-fit shrink-0 rounded-full px-3 py-1.5 text-[10px] font-medium sm:text-xs ${statusStyle(
                                match.status_pertandingan
                            )}`}
                        >
                            {statusLabel(match.status_pertandingan)}
                        </span>
                    </div>

                    <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:gap-5 sm:p-5 xl:grid-cols-4">
                        <div className="flex min-w-0 items-start gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E6EFE5] text-[#426448] sm:h-10 sm:w-10">
                                <MapPin size={17} />
                            </div>
                            <div className="min-w-0">
                                <p className="text-[10px] text-[#899389] sm:text-xs">
                                    Lapangan
                                </p>
                                <p className="mt-1 break-words text-xs font-medium text-[#293d30] sm:text-sm">
                                    {match.lapangan_id?.nama_lapangan || "-"}
                                </p>
                            </div>
                        </div>

                        <div className="flex min-w-0 items-start gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F3EBDD] text-[#92713B] sm:h-10 sm:w-10">
                                <CalendarDays size={17} />
                            </div>
                            <div className="min-w-0">
                                <p className="text-[10px] text-[#899389] sm:text-xs">
                                    Tanggal
                                </p>
                                <p className="mt-1 break-words text-xs font-medium text-[#293d30] sm:text-sm">
                                    {formatTanggal(match.tanggal_pertandingan)}
                                </p>
                            </div>
                        </div>

                        <div className="flex min-w-0 items-start gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E8ECE5] text-[#526B53] sm:h-10 sm:w-10">
                                <Clock3 size={17} />
                            </div>
                            <div className="min-w-0">
                                <p className="text-[10px] text-[#899389] sm:text-xs">
                                    Waktu
                                </p>
                                <p className="mt-1 break-words text-xs font-medium text-[#293d30] sm:text-sm">
                                    {formatWaktu(match.waktu_pertandingan)}
                                </p>
                            </div>
                        </div>

                        <div className="flex min-w-0 items-start gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E6EFE5] text-[#426448] sm:h-10 sm:w-10">
                                <UserRound size={17} />
                            </div>
                            <div className="min-w-0">
                                <p className="text-[10px] text-[#899389] sm:text-xs">
                                    Wasit Utama
                                </p>
                                <p className="mt-1 break-words text-xs font-medium text-[#293d30] sm:text-sm">
                                    {wasitUtama}
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="min-w-0 space-y-3 sm:space-y-4">
                    <div>
                        <h2 className="text-sm font-semibold text-[#293d30] sm:text-base">
                            Rincian Skor
                        </h2>
                        <p className="mt-1 text-xs text-[#667366] sm:text-sm">
                            Detail perolehan skor setiap game.
                        </p>
                    </div>

                    <div className="min-w-0 overflow-hidden rounded-xl border border-[#e1e6dc] bg-white">
                        <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 border-b border-[#e1e6dc] bg-[#FAFBF9] p-3 sm:gap-4 sm:p-5">
                            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E6EFE5] text-[#426448] sm:h-10 sm:w-10">
                                    <Users size={17} />
                                </div>

                                <div className="min-w-0">
                                    <p className="break-words text-[11px] font-semibold leading-snug text-[#293d30] sm:text-sm">
                                        {namaPeserta(match.peserta1)}
                                    </p>
                                </div>
                            </div>

                            <span className="text-center text-[10px] font-semibold text-[#899389] sm:text-xs">
                                VS
                            </span>

                            <div className="flex min-w-0 items-center justify-end gap-2 text-right sm:gap-3">
                                <div className="min-w-0">
                                    <p className="break-words text-[11px] font-semibold leading-snug text-[#293d30] sm:text-sm">
                                        {namaPeserta(match.peserta2)}
                                    </p>
                                </div>

                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F3EBDD] text-[#92713B] sm:h-10 sm:w-10">
                                    <Users size={17} />
                                </div>
                            </div>
                        </div>

                        {match.game_pertandingan?.length > 0 ? (
                            <div className="w-full overflow-x-auto">
                                <table className="w-full min-w-[360px] text-center text-xs sm:text-sm">
                                    <thead className="bg-[#F7F9F6] text-[10px] text-[#667366] sm:text-xs">
                                        <tr>
                                            <th className="w-20 px-3 py-3 text-left font-semibold sm:w-28 sm:px-5 sm:py-4">
                                                Game
                                            </th>
                                            <th className="px-3 py-3 font-semibold sm:px-5 sm:py-4">
                                                <span className="block max-w-[130px] break-words sm:max-w-none">
                                                    {namaPeserta(match.peserta1)}
                                                </span>
                                            </th>
                                            <th className="px-3 py-3 font-semibold sm:px-5 sm:py-4">
                                                <span className="block max-w-[130px] break-words sm:max-w-none">
                                                    {namaPeserta(match.peserta2)}
                                                </span>
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-[#e1e6dc]">
                                        {match.game_pertandingan.map(
                                            (game, index) => (
                                                <tr
                                                    key={game.id}
                                                    className="transition hover:bg-[#FAFBF9]"
                                                >
                                                    <td className="px-3 py-3 text-left font-medium text-[#293d30] sm:px-5 sm:py-4">
                                                        Game{" "}
                                                        {game.nomor_game ||
                                                            game.game ||
                                                            index + 1}
                                                    </td>

                                                    <td className="px-3 py-3 font-semibold text-[#293d30] sm:px-5 sm:py-4">
                                                        {game.skor_peserta1 ??
                                                            game.skor1 ??
                                                            0}
                                                    </td>

                                                    <td className="px-3 py-3 font-semibold text-[#293d30] sm:px-5 sm:py-4">
                                                        {game.skor_peserta2 ??
                                                            game.skor2 ??
                                                            0}
                                                    </td>
                                                </tr>
                                            )
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="px-4 py-10 text-center sm:px-5 sm:py-14">
                                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-[#F1F2EF] text-[#899389] sm:h-11 sm:w-11">
                                    <FileText size={19} />
                                </div>
                                <p className="mt-3 text-xs font-medium text-[#293d30] sm:text-sm">
                                    Belum ada skor pertandingan
                                </p>
                                <p className="mt-1 text-[10px] leading-relaxed text-[#899389] sm:text-xs">
                                    Skor akan ditampilkan setelah pertandingan dimulai.
                                </p>
                            </div>
                        )}
                    </div>
                </section>

                <section className="min-w-0 space-y-3 sm:space-y-4">
                    <div>
                        <h2 className="text-sm font-semibold text-[#293d30] sm:text-base">
                            Riwayat Pelanggaran
                        </h2>
                        <p className="mt-1 text-xs text-[#667366] sm:text-sm">
                            Catatan pelanggaran selama pertandingan berlangsung.
                        </p>
                    </div>

                    <div className="min-w-0 overflow-hidden rounded-xl border border-[#e1e6dc] bg-white">
                        {riwayatPelanggaran.length > 0 ? (
                            <div className="w-full overflow-x-auto">
                                <table className="w-full min-w-[600px] text-left text-xs sm:min-w-[650px] sm:text-sm">
                                    <thead className="bg-[#F7F9F6] text-[10px] text-[#667366] sm:text-xs">
                                        <tr>
                                            <th className="px-3 py-3 font-semibold sm:px-5 sm:py-4">
                                                No.
                                            </th>
                                            <th className="px-3 py-3 font-semibold sm:px-5 sm:py-4">
                                                Pemain
                                            </th>
                                            <th className="px-3 py-3 font-semibold sm:px-5 sm:py-4">
                                                Jenis Pelanggaran
                                            </th>
                                            <th className="px-3 py-3 font-semibold sm:px-5 sm:py-4">
                                                Game
                                            </th>
                                            <th className="px-3 py-3 font-semibold sm:px-5 sm:py-4">
                                                Waktu
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-[#e1e6dc]">
                                        {riwayatPelanggaran.map(
                                            (item, index) => (
                                                <tr
                                                    key={item.id}
                                                    className="transition hover:bg-[#FAFBF9]"
                                                >
                                                    <td className="px-3 py-3 text-[#667366] sm:px-5 sm:py-4">
                                                        {index + 1}
                                                    </td>

                                                    <td className="px-3 py-3 font-medium text-[#293d30] sm:px-5 sm:py-4">
                                                        {namaPelanggar(
                                                            item.pemain_pendaftaran_id
                                                        )}
                                                    </td>

                                                    <td className="px-3 py-3 sm:px-5 sm:py-4">
                                                        <span className="inline-flex max-w-full items-center rounded-full bg-[#F3EBDD] px-2.5 py-1.5 text-[10px] font-medium text-[#92713B] sm:px-3 sm:text-xs">
                                                            {item.jenis_pelanggaran}
                                                        </span>
                                                    </td>

                                                    <td className="whitespace-nowrap px-3 py-3 text-[#293d30] sm:px-5 sm:py-4">
                                                        Game {item.nomor_game}
                                                    </td>

                                                    <td className="whitespace-nowrap px-3 py-3 text-[#667366] sm:px-5 sm:py-4">
                                                        {formatTanggalWaktu(
                                                            item.waktu
                                                        )}
                                                    </td>
                                                </tr>
                                            )
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="px-4 py-10 text-center sm:px-5 sm:py-12">
                                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-[#F3EBDD] text-[#92713B] sm:h-11 sm:w-11">
                                    <AlertCircle size={20} />
                                </div>

                                <p className="mt-3 text-xs font-medium text-[#293d30] sm:text-sm">
                                    Belum ada pelanggaran tercatat
                                </p>

                                <p className="mt-1 text-[10px] leading-relaxed text-[#899389] sm:text-xs">
                                    Riwayat pelanggaran pertandingan akan muncul di sini.
                                </p>
                            </div>
                        )}
                    </div>
                </section>
            </div>
        </AdminLayout>
    );
}