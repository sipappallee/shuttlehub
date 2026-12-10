"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useParams, useRouter } from "next/navigation";
import {
    ArrowLeft,
    Calendar,
    Clock,
    MapPin,
    Radio,
    Trophy,
    User,
    Gavel,
    Flag,
} from "lucide-react";
import { socket, joinLiveScore } from "@/lib/socket";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";

type Peserta = {
    id: number;
    pendaftaran_id: string;
    nama_lengkap: string;
    nama_panggilan?: string;
    foto_peserta?: string | null;
    gambar_diri?: string | null;
};

type Game = {
    id: number;
    nomor_game: number;
    skor_peserta1: number;
    skor_peserta2: number;
};

type Fault = {
    id: number;
    pemain_pendaftaran_id: number;
    jenis_pelanggaran: string;
    nomor_game: number;
    waktu: string;
};

type Wasit = {
    id: number;
    nama: string;
    peran: string;
};

type Pertandingan = {
    id: number;
    babak: string;
    nomor_pertandingan: number;
    tanggal_pertandingan?: string;
    waktu_pertandingan?: string;
    status_pertandingan: string;
    peserta1: Peserta[];
    peserta2: Peserta[];
    game_pertandingan: Game[];
    penugasan_wasit: Wasit[];
    kelas_turnamen_id: {
        sektor: string;
        kategori_usia: string;
    };
    lapangan_id?: {
        nama_lapangan: string;
    };
    turnamen?: {
        nama: string;
        venue: string;
    };
    pemenang_pendaftaran_id?: number | null;
};

type LiveScoreUpdate = {
    pertandingan_id: number;
    game: Game;
    kemenangan: {
        peserta1: number;
        peserta2: number;
    };
    pemenang_game: number | null;
    pemenang_pertandingan: number | null;
    status_pertandingan: string;
};

type MatchStatusUpdate = {
    pertandingan_id: number;
    status_pertandingan: string;
};

const STATUS_LABEL: Record<string, string> = {
    belum_dimulai: "Akan Datang",
    berlangsung: "Sedang Berlangsung",
    selesai: "Selesai",
    ditunda: "Ditunda",
    dibatalkan: "Dibatalkan",
};

function getFotoUrl(path?: string | null) {
    if (!path) return "";

    if (path.startsWith("http")) return path;

    return `${API_URL}${path.replace(
        "/dokumen-peserta/",
        "/foto-peserta/"
    )}`;
}

function formatTanggal(value?: string) {
    if (!value) return "Belum ditentukan";

    return new Date(value).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
}

function getNamaPeserta(peserta: Peserta[]) {
    return (
        peserta
            ?.map((item) => item.nama_lengkap || item.nama_panggilan)
            .filter(Boolean)
            .join(" & ") || "Menunggu peserta"
    );
}

function gameSelesai(game: Game) {
    const tertinggi = Math.max(
        game.skor_peserta1,
        game.skor_peserta2
    );

    const selisih = Math.abs(
        game.skor_peserta1 - game.skor_peserta2
    );

    return tertinggi === 30 || (tertinggi >= 21 && selisih >= 2);
}

function PlayerInfo({
    peserta,
    winner,
}: {
    peserta: Peserta[];
    winner: boolean;
}) {
    if (!peserta?.length) {
        return (
            <div className="flex flex-1 flex-col items-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#f0f3ef] sm:h-24 sm:w-24">
                    <User size={30} className="text-[#a0aaa1]" />
                </div>
                <p className="mt-3 text-xs text-[#929b93]">
                    Menunggu peserta
                </p>
            </div>
        );
    }

    return (
        <div className="flex min-w-0 flex-1 flex-col items-center">
            <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
                {peserta.map((item, index) => {
                    const foto = item.foto_peserta || item.gambar_diri;
                    const nama =
                        item.nama_lengkap ||
                        item.nama_panggilan ||
                        "Pemain";

                    return (
                        <div
                            key={item.id || index}
                            className="flex min-w-0 flex-col items-center"
                        >
                            <div className="relative">
                                <img
                                    src={
                                        foto
                                            ? getFotoUrl(foto)
                                            : "/foto/player.jpg"
                                    }
                                    alt={nama}
                                    onError={(e) => {
                                        e.currentTarget.src = "/foto/player.jpg";
                                    }}
                                    className="h-16 w-16 rounded-full border border-[#e8ece7] object-cover sm:h-24 sm:w-24"
                                />

                                {winner && (
                                    <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#d8b45e] text-white">
                                        <Trophy size={12} />
                                    </span>
                                )}
                            </div>

                            <p className="mt-2 max-w-[120px] text-center text-xs font-semibold text-[#344035] sm:max-w-[160px] sm:text-sm">
                                {nama}
                            </p>
                        </div>
                    );
                })}
            </div>

            {winner && (
                <span className="mt-3 rounded-full bg-[#edf4ed] px-3 py-1 text-[10px] font-semibold text-[#527354]">
                    PEMENANG
                </span>
            )}
        </div>
    );
}

function InfoItem({
    icon,
    label,
    value,
}: {
    icon: ReactNode;
    label: string;
    value: string;
}) {
    return (
        <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f0f4ef] text-[#58715b]">
                {icon}
            </div>
            <div className="min-w-0">
                <p className="text-xs text-[#929b93]">{label}</p>
                <p className="mt-1 truncate text-sm font-semibold text-[#344035]">
                    {value}
                </p>
            </div>
        </div>
    );
}

export default function LiveScorePage() {
    const params = useParams();
    const router = useRouter();
    const id = Number(params.id);

    const [match, setMatch] = useState<Pertandingan | null>(null);
    const [faults, setFaults] = useState<Fault[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!id || Number.isNaN(id)) {
            setError("ID pertandingan tidak valid.");
            setLoading(false);
            return;
        }

        let active = true;

        async function fetchMatch() {
            try {
                setLoading(true);
                setError("");

                const response = await fetch(
                    `${API_URL}/pertandingan/${id}`,
                    { cache: "no-store" }
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(
                        result.message || "Gagal mengambil pertandingan."
                    );
                }

                if (!active) return;

                setMatch({
                    ...result.data,
                    peserta1: result.data.peserta1 || [],
                    peserta2: result.data.peserta2 || [],
                    game_pertandingan: [
                        ...(result.data.game_pertandingan || []),
                    ].sort((a: Game, b: Game) =>
                        a.nomor_game - b.nomor_game
                    ),
                    penugasan_wasit: result.data.penugasan_wasit || [],
                });

                const faultResponse = await fetch(
                    `${API_URL}/pertandingan/${id}/pelanggaran`,
                    { cache: "no-store" }
                );

                const faultResult = await faultResponse.json();

                console.log("Data pelanggaran API:", faultResult);

                if (faultResponse.ok) {
                    const dataFault = Array.isArray(faultResult.data)
                        ? faultResult.data
                        : [];

                    if (active) {
                        setFaults(dataFault);
                    }
                }
            } catch (err) {
                if (active) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Terjadi kesalahan."
                    );
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        function handleLiveUpdate(data: LiveScoreUpdate) {
            if (Number(data.pertandingan_id) !== id) return;

            setMatch((current) => {
                if (!current) return current;

                const games = [...current.game_pertandingan];
                const index = games.findIndex(
                    (game) =>
                        game.nomor_game === data.game.nomor_game
                );

                if (index >= 0) {
                    games[index] = data.game;
                } else {
                    games.push(data.game);
                }

                return {
                    ...current,
                    game_pertandingan: games.sort(
                        (a, b) => a.nomor_game - b.nomor_game
                    ),
                    status_pertandingan: data.status_pertandingan,
                    pemenang_pendaftaran_id:
                        data.pemenang_pertandingan,
                };
            });
        }

        function handleStatusUpdate(data: MatchStatusUpdate) {
            if (Number(data.pertandingan_id) !== id) return;

            setMatch((current) =>
                current
                    ? {
                        ...current,
                        status_pertandingan: data.status_pertandingan,
                    }
                    : current
            );
        }

        fetchMatch();

        socket.on("liveScoreUpdated", handleLiveUpdate);
        socket.on("matchStatusUpdated", handleStatusUpdate);
        joinLiveScore(id);

        return () => {
            active = false;
            socket.off("liveScoreUpdated", handleLiveUpdate);
            socket.off("matchStatusUpdated", handleStatusUpdate);
        };
    }, [id]);

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#f7f9f6]">
                <p className="text-sm text-[#78847b]">
                    Memuat pertandingan...
                </p>
            </div>
        );
    }

    if (error || !match) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center bg-[#f7f9f6] px-4 text-center">
                <Flag size={30} className="text-[#829187]" />
                <h2 className="mt-4 text-lg font-semibold text-[#29372e]">
                    Pertandingan tidak ditemukan
                </h2>
                <p className="mt-2 text-sm text-[#849087]">
                    {error || "Data pertandingan tidak tersedia."}
                </p>
                <button
                    onClick={() => router.back()}
                    className="mt-6 flex items-center gap-2 rounded-lg bg-[#344035] px-5 py-3 text-sm font-medium text-white hover:bg-[#26372d]"
                >
                    <ArrowLeft size={16} />
                    Kembali
                </button>
            </div>
        );
    }

    const player1 = match.peserta1 || [];
    const player2 = match.peserta2 || [];
    const games = match.game_pertandingan || [];

    const isLive = match.status_pertandingan === "berlangsung";
    const isFinished = match.status_pertandingan === "selesai";

    const winner1 =
        isFinished &&
        player1.some(
            (item) =>
                Number(item.pendaftaran_id) ===
                Number(match.pemenang_pendaftaran_id)
        );

    const winner2 =
        isFinished &&
        player2.some(
            (item) =>
                Number(item.pendaftaran_id) ===
                Number(match.pemenang_pendaftaran_id)
        );

    const getNamaPemainFault = (pendaftaranId: number) => {
        const semuaPeserta = [...player1, ...player2];

        const pemain = semuaPeserta.find(
            (item) =>
                Number(item.pendaftaran_id) === Number(pendaftaranId)
        );

        return (
            pemain?.nama_lengkap ||
            pemain?.nama_panggilan ||
            "Pemain"
        );
    };

    console.log("Fault state:", faults);

    const wasitUtama = match.penugasan_wasit?.find(
        (wasit) => wasit.peran === "wasit_utama"
    );

    const gameAktif =
        games.find((game) => !gameSelesai(game)) ||
        [...games].sort(
            (a, b) => b.nomor_game - a.nomor_game
        )[0];

    const statusStyle = isLive
        ? "bg-red-50 text-red-600"
        : isFinished
            ? "bg-[#edf4ed] text-[#527354]"
            : "bg-[#f5f2e8] text-[#9a7b3e]";

    return (
        <main className="min-h-screen bg-[#f7f9f6] pb-12">
            <div className="mx-auto max-w-5xl px-4 pt-6 sm:px-6 sm:pt-9">
                <button
                    onClick={() => router.back()}
                    className="mb-6 flex items-center gap-2 text-sm font-medium text-[#758278] transition hover:text-[#344035]"
                >
                    <ArrowLeft size={17} />
                    Kembali
                </button>

                <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <h1 className="text-2xl font-bold text-[#29372e] sm:text-3xl">
                            {match.turnamen?.nama || "Tournament"}
                        </h1>

                        <div className="mt-3 flex flex-wrap gap-2">
                            {[
                                match.kelas_turnamen_id?.sektor,
                                match.kelas_turnamen_id?.kategori_usia,
                                match.babak,
                            ].filter(Boolean).map((item, index) => (
                                <span
                                    key={index}
                                    className="rounded-md bg-[#eaf0e9] px-3 py-1.5 text-xs font-medium text-[#596c5d]"
                                >
                                    {item}
                                </span>
                            ))}
                        </div>
                    </div>

                    <span
                        className={`w-fit rounded-full px-3 py-2 text-xs font-semibold ${statusStyle}`}
                    >
                        {isLive && (
                            <span className="mr-2 inline-block h-2 w-2 animate-pulse rounded-full bg-red-500" />
                        )}
                        {STATUS_LABEL[match.status_pertandingan] ||
                            match.status_pertandingan}
                    </span>
                </div>

                <section className="overflow-hidden rounded-2xl border border-[#e7ebe5] bg-white">
                    <div className="flex items-center justify-between border-b border-[#edf0ec] px-5 py-4 sm:px-7">
                        <div>
                            <p className="text-xs text-[#929b93]">
                                {match.babak} · Match {match.nomor_pertandingan}
                            </p>
                            <h2 className="mt-1 font-semibold text-[#344035]">
                                Live Match Score
                            </h2>
                        </div>

                        {isLive && (
                            <span className="flex items-center gap-1.5 text-xs font-semibold text-red-500">
                                <Radio size={15} />
                                LIVE
                            </span>
                        )}
                    </div>

                    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-3 py-10 sm:gap-8 sm:px-10 sm:py-14">
                        <PlayerInfo peserta={player1} winner={winner1} />

                        <div className="flex flex-col items-center">
                            <div className="flex items-center gap-2 text-4xl font-bold text-[#29372e] sm:gap-4 sm:text-6xl">
                                <span>{gameAktif?.skor_peserta1 ?? 0}</span>
                                <span className="text-[#c4cdc4]">:</span>
                                <span>{gameAktif?.skor_peserta2 ?? 0}</span>
                            </div>

                            <span className="mt-3 rounded-md bg-[#edf3ed] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#5d765f]">
                                {gameAktif
                                    ? `Game ${gameAktif.nomor_game}`
                                    : "Belum dimulai"}
                            </span>
                        </div>

                        <PlayerInfo peserta={player2} winner={winner2} />
                    </div>

                    <div className="border-t border-[#edf0ec] px-4 py-6 sm:px-7">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-sm font-bold text-[#344035]">
                                Rincian Skor
                            </h2>
                            <span className="text-xs text-[#929b93]">
                                Best of 3
                            </span>
                        </div>

                        <div className="overflow-x-auto">
                            <div className="min-w-[340px]">
                                <div className="grid grid-cols-[1fr_repeat(3,60px)] rounded-lg bg-[#f5f7f4] px-3 py-3 text-[10px] font-semibold text-[#8a988c] sm:grid-cols-[1fr_repeat(3,80px)]">
                                    <span>Pemain</span>
                                    {[1, 2, 3].map((number) => (
                                        <span key={number} className="text-center">
                                            Game {number}
                                        </span>
                                    ))}
                                </div>

                                {[player1, player2].map((peserta, index) => (
                                    <div
                                        key={index}
                                        className="grid grid-cols-[1fr_repeat(3,60px)] items-center border-b border-[#edf0ec] px-3 py-4 last:border-0 sm:grid-cols-[1fr_repeat(3,80px)]"
                                    >
                                        <span className="truncate pr-2 text-xs font-medium text-[#465449] sm:text-sm">
                                            {getNamaPeserta(peserta)}
                                        </span>

                                        {[1, 2, 3].map((number) => {
                                            const game = games.find(
                                                (item) =>
                                                    item.nomor_game === number
                                            );

                                            const score = game
                                                ? index === 0
                                                    ? game.skor_peserta1
                                                    : game.skor_peserta2
                                                : "-";

                                            return (
                                                <span
                                                    key={number}
                                                    className="text-center text-sm font-semibold text-[#344035]"
                                                >
                                                    {score}
                                                </span>
                                            );
                                        })}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                <section className="mt-5 rounded-2xl border border-[#e7ebe5] bg-white p-5 sm:p-7">
                    <div className="mb-5 flex items-center justify-between gap-3">
                        <div>
                            <h2 className="text-base font-bold text-[#344035]">
                                Riwayat Pelanggaran
                            </h2>
                            <p className="mt-1 text-xs text-[#929b93]">
                                Catatan pelanggaran selama pertandingan.
                            </p>
                        </div>

                        <span className="shrink-0 rounded-full bg-[#f5f2e8] px-3 py-1 text-xs font-semibold text-[#9a7b3e]">
                            {faults.length} Pelanggaran
                        </span>
                    </div>

                    {faults.length > 0 ? (
                        <div className="space-y-3">
                            {faults.map((fault) => (
                                <div
                                    key={fault.id}
                                    className="flex flex-col justify-between gap-3 rounded-xl border border-[#edf0ec] bg-[#fafbf9] p-4 sm:flex-row sm:items-center"
                                >
                                    <div className="flex items-start gap-3">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f5eee2] text-[#a47c3e]">
                                            <Flag size={18} />
                                        </div>

                                        <div>
                                            <p className="text-sm font-semibold text-[#344035]">
                                                {fault.jenis_pelanggaran}
                                            </p>

                                            <p className="mt-1 text-xs text-[#78847b]">
                                                {getNamaPemainFault(
                                                    fault.pemain_pendaftaran_id
                                                )}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 pl-[52px] text-xs text-[#849087] sm:pl-0">
                                        <span className="rounded-md bg-[#edf3ed] px-2.5 py-1 font-medium text-[#58715b]">
                                            Game {fault.nomor_game}
                                        </span>

                                        <span>
                                            {new Date(fault.waktu).toLocaleTimeString(
                                                "id-ID",
                                                {
                                                    hour: "2-digit",
                                                    minute: "2-digit",
                                                }
                                            )}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-xl border border-dashed border-[#dfe6dc] px-4 py-8 text-center">
                            <Flag
                                size={22}
                                className="mx-auto text-[#a0aaa1]"
                            />

                            <p className="mt-3 text-sm font-medium text-[#667366]">
                                Belum ada pelanggaran
                            </p>

                            <p className="mt-1 text-xs text-[#929b93]">
                                Riwayat pelanggaran akan muncul di sini.
                            </p>
                        </div>
                    )}
                </section>

                <section className="mt-5 rounded-2xl border border-[#e7ebe5] bg-white p-5 sm:p-7">
                    <h2 className="mb-6 text-base font-bold text-[#344035]">
                        Informasi Pertandingan
                    </h2>

                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        <InfoItem
                            icon={<Calendar size={18} />}
                            label="Tanggal"
                            value={formatTanggal(match.tanggal_pertandingan)}
                        />

                        <InfoItem
                            icon={<Clock size={18} />}
                            label="Waktu"
                            value={
                                match.waktu_pertandingan
                                    ? `${match.waktu_pertandingan.slice(0, 5)} WIB`
                                    : "Belum ditentukan"
                            }
                        />

                        <InfoItem
                            icon={<MapPin size={18} />}
                            label="Lapangan"
                            value={
                                match.lapangan_id?.nama_lapangan ||
                                "Belum ditentukan"
                            }
                        />

                        <InfoItem
                            icon={<Gavel size={18} />}
                            label="Wasit Utama"
                            value={wasitUtama?.nama || "Belum ditentukan"}
                        />
                    </div>
                </section>

                <p className="mt-6 text-center text-xs text-[#a0aaa1]">
                    ShuttleHub · Live Match Score
                </p>
            </div>
        </main>
    );
}