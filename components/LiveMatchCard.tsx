import Link from "next/link";
import { Calendar, MapPin, Radio } from "lucide-react";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";

type Peserta = {
    id: number;
    pendaftaran_id: string;
    nama_lengkap: string;
    nama_klub?: string;
    foto_peserta?: string;
};

type Game = {
    id: number;
    nomor_game: number;
    skor_peserta1: number;
    skor_peserta2: number;
};

export type Pertandingan = {
    id: number;
    babak: string;
    nomor_pertandingan: number;
    tanggal_pertandingan?: string;
    waktu_pertandingan?: string;
    status_pertandingan: string;
    status_publikasi: "draft" | "published";
    peserta1: Peserta[];
    peserta2: Peserta[];
    game_pertandingan: Game[];
    lapangan_id?: {
        nama_lapangan: string;
    };
};

type Props = {
    match: Pertandingan;
    slug: string;
};

function getNamaPeserta(peserta?: Peserta[]) {
    if (!peserta?.length) return "Menunggu peserta";

    return peserta
        .map((item) => item.nama_lengkap)
        .filter(Boolean)
        .join(" & ");
}

function gameSelesai(game: Game) {
    const tertinggi = Math.max(
        game.skor_peserta1,
        game.skor_peserta2
    );

    const selisih = Math.abs(
        game.skor_peserta1 - game.skor_peserta2
    );

    return (
        tertinggi === 30 ||
        (tertinggi >= 21 && selisih >= 2)
    );
}

function getKemenangan(match: Pertandingan) {
    const games = match.game_pertandingan || [];

    return {
        peserta1: games.filter(
            (game) =>
                gameSelesai(game) &&
                game.skor_peserta1 > game.skor_peserta2
        ).length,

        peserta2: games.filter(
            (game) =>
                gameSelesai(game) &&
                game.skor_peserta2 > game.skor_peserta1
        ).length,
    };
}

function getStatusLabel(status: string) {
    const labels: Record<string, string> = {
        belum_dimulai: "Akan Datang",
        berlangsung: "Sedang Berlangsung",
        selesai: "Selesai",
        ditunda: "Ditunda",
        dibatalkan: "Dibatalkan",
    };

    return labels[status] || status;
}

function getStatusStyle(status: string) {
    if (status === "berlangsung") {
        return "bg-[#e5f3e8] text-[#347346]";
    }

    if (status === "selesai") {
        return "bg-[#eaf0eb] text-[#496b50]";
    }

    if (status === "ditunda" || status === "dibatalkan") {
        return "bg-gray-100 text-gray-600";
    }

    return "bg-[#fff5dc] text-[#a66b16]";
}

function formatTanggal(value?: string) {
    if (!value) return "Tanggal belum ditentukan";

    return new Date(value).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
}

export default function LiveMatchCard({ match, slug }: Props) {
    const player1 = match.peserta1 || [];
    const player2 = match.peserta2 || [];

    const kemenangan = getKemenangan(match);

    const isLive = match.status_pertandingan === "berlangsung";

    return (
        <Link
            href={`/tournament/${slug}/live-score/${match.id}`}
            className="group block overflow-hidden rounded-xl border border-[#e1e8e2] bg-white shadow-sm transition-all duration-200 hover:border-[#b8cbb9] hover:shadow-md"
        >
            <div className="border-b border-[#edf1ed] px-4 py-3">
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <h3 className="truncate text-xs font-semibold text-[#344035]">
                            MATCH {match.nomor_pertandingan}
                        </h3>

                        <p className="mt-1.5 text-[10px] font-medium text-[#647168]">
                            {match.babak}
                        </p>
                    </div>

                    <span
                        className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[9px] font-semibold ${getStatusStyle(
                            match.status_pertandingan
                        )}`}
                    >
                        {isLive && <Radio size={11} />}
                        {getStatusLabel(match.status_pertandingan)}
                    </span>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-[10px] text-[#7b887e]">
                    <span className="flex items-center gap-1.5">
                        <Calendar size={12} />
                        {formatTanggal(match.tanggal_pertandingan)}
                    </span>

                    <span className="flex items-center gap-1.5">
                        <MapPin size={12} />
                        {match.lapangan_id?.nama_lapangan || "Lapangan -"}
                    </span>
                </div>
            </div>

            <div className="space-y-2.5 p-3">
                <div className="flex min-h-[58px] items-center gap-3 rounded-lg border border-[#edf1ed] bg-[#fafcfa] px-3 py-2">
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-[#344035]">
                            {getNamaPeserta(player1)}
                        </p>
                    </div>

                    <span className="text-lg font-bold text-[#344035]">
                        {kemenangan.peserta1}
                    </span>
                </div>

                <div className="flex min-h-[58px] items-center gap-3 rounded-lg border border-[#edf1ed] bg-[#fafcfa] px-3 py-2">
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-[#344035]">
                            {getNamaPeserta(player2)}
                        </p>
                    </div>

                    <span className="text-lg font-bold text-[#344035]">
                        {kemenangan.peserta2}
                    </span>
                </div>
            </div>
        </Link>
    );
}