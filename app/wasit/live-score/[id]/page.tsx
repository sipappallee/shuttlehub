"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { io } from "socket.io-client";
import { ArrowLeft, Plus, Play, RotateCcw, AlertTriangle, CalendarDays, Clock3, MapPin, Trophy, ShieldCheck, Flag } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";

type Peserta = {
    nama_lengkap?: string;
    nama_panggilan?: string;
};

type Game = {
    id?: number;
    nomor_game: number;
    skor_peserta1: number;
    skor_peserta2: number;
};

type Pertandingan = {
    id: number;
    babak: string;
    status_pertandingan: string;
    tanggal_pertandingan?: string;
    waktu_pertandingan?: string;
    peserta1_pendaftaran_id: number;
    peserta2_pendaftaran_id: number;
    pemenang_pendaftaran_id?: number | null;
    kelas_turnamen_id?: { sektor: string };
    lapangan_id?: { nama_lapangan: string };
    turnamen?: { nama: string };
    peserta1?: Peserta[];
    peserta2?: Peserta[];
    penugasan_wasit?: {
        wasit_id: number;
        nama?: string;
        peran: string;
    }[];
};

type Fault = {
    id: number;
    pemain_pendaftaran_id: number;
    jenis_pelanggaran: string;
    nomor_game: number;
    waktu: string;
};

const inputClass =
    "w-full min-w-0 rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#718D70]";

function namaPeserta(data?: Peserta[]) {
    return data?.length
        ? data.map((p) => p.nama_panggilan || p.nama_lengkap || "-").join(" / ")
        : "Menunggu peserta";
}

function gameSelesai(game: Game) {
    return (
        (Math.max(game.skor_peserta1, game.skor_peserta2) >= 21 &&
            Math.abs(game.skor_peserta1 - game.skor_peserta2) >= 2) ||
        game.skor_peserta1 === 30 ||
        game.skor_peserta2 === 30
    );
}

function hitungKemenangan(games: Game[]) {
    return {
        peserta1: games.filter(
            (g) => gameSelesai(g) && g.skor_peserta1 > g.skor_peserta2
        ).length,
        peserta2: games.filter(
            (g) => gameSelesai(g) && g.skor_peserta2 > g.skor_peserta1
        ).length,
    };
}

export default function WasitLiveScorePage() {
    const params = useParams();
    const id = Number(params.id);

    const [match, setMatch] = useState<Pertandingan | null>(null);
    const [scores, setScores] = useState<Game[]>([]);
    const [gameAktif, setGameAktif] = useState(1);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [faults, setFaults] = useState<Fault[]>([]);
    const [showFaultForm, setShowFaultForm] = useState(false);
    const [selectedPlayer, setSelectedPlayer] = useState("");
    const [faultType, setFaultType] = useState("Fault Servis");
    const [savingFault, setSavingFault] = useState(false);

    const [lastPoint, setLastPoint] = useState<{
        player: 1 | 2;
        game: number;
    } | null>(null);

    useEffect(() => {
        let aktif = true;

        const loadData = async () => {
            try {
                const token = localStorage.getItem("token_wasit");

                if (!token) {
                    throw new Error("Silakan login terlebih dahulu.");
                }

                const headers = {
                    Authorization: `Bearer ${token}`,
                };

                const [detailRes, scoreRes, faultRes] = await Promise.all([
                    fetch(`${API_URL}/pertandingan/${id}`, {
                        headers,
                        cache: "no-store",
                    }),
                    fetch(`${API_URL}/pertandingan/${id}/live-score`, {
                        headers,
                        cache: "no-store",
                    }),
                    fetch(`${API_URL}/pertandingan/${id}/pelanggaran`, {
                        headers,
                        cache: "no-store",
                    }),
                ]);

                if (!detailRes.ok) {
                    const errorText = await detailRes.text();

                    throw new Error(
                        `Detail pertandingan (${detailRes.status}): ${errorText}`
                    );
                }

                if (!scoreRes.ok) {
                    const errorText = await scoreRes.text();

                    throw new Error(
                        `Live score (${scoreRes.status}): ${errorText}`
                    );
                }

                const detail = await detailRes.json();
                const score = await scoreRes.json();

                const fault = faultRes.ok
                    ? await faultRes.json()
                    : { data: [] };

                if (!aktif) return;

                const data: Pertandingan = detail.data;
                const games: Game[] = score.data?.game_pertandingan || [];

                setMatch(data);
                setSelectedPlayer(String(data.peserta1_pendaftaran_id));

                setFaults(
                    Array.isArray(fault.data) ? fault.data : []
                );

                setScores(
                    [1, 2, 3].map((nomor) => {
                        const game = games.find(
                            (g) => Number(g.nomor_game) === nomor
                        );

                        return {
                            id: game?.id,
                            nomor_game: nomor,
                            skor_peserta1: Number(game?.skor_peserta1 || 0),
                            skor_peserta2: Number(game?.skor_peserta2 || 0),
                        };
                    })
                );
            } catch (err) {
                if (aktif) {
                    setError(
                        err instanceof Error ? err.message : "Gagal memuat data."
                    );
                }
            } finally {
                if (aktif) setLoading(false);
            }
        };

        if (!id || Number.isNaN(id)) {
            setError("ID pertandingan tidak valid.");
            setLoading(false);
        } else {
            loadData();
        }

        return () => {
            aktif = false;
        };
    }, [id]);

    useEffect(() => {
        if (!id) return;

        let aktif = true;

        const socket = io(API_URL, {
            autoConnect: false,
            transports: ["websocket", "polling"],
        });

        const loadData = async () => {
            try {
                const token = localStorage.getItem("token_wasit");
                if (!token) return;

                const headers = {
                    Authorization: `Bearer ${token}`,
                };

                const [detailRes, scoreRes] = await Promise.all([
                    fetch(`${API_URL}/pertandingan/${id}`, {
                        headers,
                        cache: "no-store",
                    }),
                    fetch(`${API_URL}/pertandingan/${id}/live-score`, {
                        headers,
                        cache: "no-store",
                    }),
                ]);

                if (!detailRes.ok || !scoreRes.ok) return;

                const detail = await detailRes.json();
                const score = await scoreRes.json();

                if (!aktif) return;

                const data: Pertandingan = detail.data;
                const games: Game[] = score.data?.game_pertandingan || [];

                setMatch(data);

                setScores(
                    [1, 2, 3].map((nomor) => {
                        const game = games.find(
                            (g) => Number(g.nomor_game) === nomor
                        );

                        return {
                            id: game?.id,
                            nomor_game: nomor,
                            skor_peserta1: Number(game?.skor_peserta1 || 0),
                            skor_peserta2: Number(game?.skor_peserta2 || 0),
                        };
                    })
                );
            } catch (err) {
                console.error("Gagal memperbarui live score:", err);
            }
        };

        socket.on("connect", () => {
            socket.emit("joinLiveScore", {
                pertandinganId: id,
            });
        });

        socket.on("liveScoreUpdated", loadData);
        socket.on("liveScoreError", console.error);

        socket.connect();

        return () => {
            aktif = false;
            socket.disconnect();
        };
    }, [id]);

    const pemain1 = namaPeserta(match?.peserta1);
    const pemain2 = namaPeserta(match?.peserta2);

    const status =
        match?.status_pertandingan === "berlangsung"
            ? "Berlangsung"
            : match?.status_pertandingan === "selesai"
                ? "Selesai"
                : "Terjadwal";

    const currentGame = scores.find((g) => g.nomor_game === gameAktif);
    const kemenangan = hitungKemenangan(scores);

    const bisaMainGame = (nomor: number) => {
        if (nomor === 1) return true;

        const gameSebelumnya = scores.find(
            (g) => g.nomor_game === nomor - 1
        );

        return !!gameSebelumnya && gameSelesai(gameSebelumnya);
    };

    const winner =
        match?.status_pertandingan === "selesai"
            ? match.pemenang_pendaftaran_id === match.peserta1_pendaftaran_id
                ? pemain1
                : match.pemenang_pendaftaran_id === match.peserta2_pendaftaran_id
                    ? pemain2
                    : kemenangan.peserta1 > kemenangan.peserta2
                        ? pemain1
                        : pemain2
            : "";

    const updateScore = async (
        game: Game,
        skor1: number,
        skor2: number
    ) => {
        try {
            setSaving(true);
            setError("");

            const response = await fetch(
                `${API_URL}/pertandingan/${id}/live-score`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("token_wasit")}`,
                    },
                    body: JSON.stringify({
                        nomor_game: game.nomor_game,
                        skor_peserta1: skor1,
                        skor_peserta2: skor2,
                    }),
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Gagal menyimpan skor.");
            }

            const token = localStorage.getItem("token_wasit");

            const scoreRes = await fetch(
                `${API_URL}/pertandingan/${id}/live-score`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                    cache: "no-store",
                }
            );

            if (scoreRes.ok) {
                const score = await scoreRes.json();
                const games: Game[] = score.data?.game_pertandingan || [];

                setScores(
                    [1, 2, 3].map((nomor) => {
                        const data = games.find(
                            (g) => Number(g.nomor_game) === nomor
                        );

                        return {
                            id: data?.id,
                            nomor_game: nomor,
                            skor_peserta1: Number(data?.skor_peserta1 || 0),
                            skor_peserta2: Number(data?.skor_peserta2 || 0),
                        };
                    })
                );
            }

            return true;
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Gagal memperbarui skor."
            );
            return false;
        } finally {
            setSaving(false);
        }
    };

    const addPoint = async (player: 1 | 2) => {
        if (!bisaMainGame(gameAktif)) {
            setError(`Selesaikan Game ${gameAktif - 1} terlebih dahulu.`);
            return;
        }

        if (
            !currentGame ||
            status !== "Berlangsung" ||
            saving ||
            winner ||
            kemenangan.peserta1 >= 2 ||
            kemenangan.peserta2 >= 2 ||
            gameSelesai(currentGame)
        ) return;

        const skor1 =
            currentGame.skor_peserta1 + (player === 1 ? 1 : 0);
        const skor2 =
            currentGame.skor_peserta2 + (player === 2 ? 1 : 0);

        if (await updateScore(currentGame, skor1, skor2)) {
            setLastPoint({
                player,
                game: gameAktif,
            });
        }
    };

    const undoPoint = async () => {
        if (!currentGame || !lastPoint || lastPoint.game !== gameAktif) return;
        if (saving || status !== "Berlangsung" || winner) return;

        const skor1 =
            currentGame.skor_peserta1 - (lastPoint.player === 1 ? 1 : 0);
        const skor2 =
            currentGame.skor_peserta2 - (lastPoint.player === 2 ? 1 : 0);

        if (skor1 < 0 || skor2 < 0) return;

        if (await updateScore(currentGame, skor1, skor2)) {
            setLastPoint(null);
        }
    };

    const handleStart = async () => {
        try {
            setSaving(true);
            setError("");

            const response = await fetch(`${API_URL}/pertandingan/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("token_wasit")}`,
                },
                body: JSON.stringify({
                    status_pertandingan: "berlangsung",
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Gagal memulai pertandingan.");
            }

            setMatch((prev) =>
                prev ? { ...prev, status_pertandingan: "berlangsung" } : prev
            );
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Gagal memulai pertandingan."
            );
        } finally {
            setSaving(false);
        }
    };

    const addFault = async () => {
        try {
            setSavingFault(true);
            setError("");

            if (!selectedPlayer) {
                throw new Error("Pilih pemain terlebih dahulu.");
            }

            const response = await fetch(
                `${API_URL}/pertandingan/${id}/pelanggaran`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("token_wasit")}`,
                    },
                    body: JSON.stringify({
                        pemain_pendaftaran_id: Number(selectedPlayer),
                        jenis_pelanggaran: faultType,
                        nomor_game: gameAktif,
                    }),
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Gagal menyimpan pelanggaran."
                );
            }

            setFaults(
                Array.isArray(result.data) ? result.data : []
            );

            setShowFaultForm(false);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Gagal menyimpan pelanggaran."
            );
        } finally {
            setSavingFault(false);
        }
    };

    if (loading) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-[#F7F9F6] px-4 text-center text-sm text-gray-500">
                Memuat pertandingan...
            </main>
        );
    }

    if (error && !match) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-[#F7F9F6] p-4 sm:p-5">
                <div className="w-full max-w-md rounded-xl bg-white p-5 text-center shadow-sm sm:p-8">
                    <AlertTriangle className="mx-auto text-red-500" size={28} />
                    <h2 className="mt-3 font-bold text-[#344035]">
                        Pertandingan tidak dapat dimuat
                    </h2>
                    <p className="mt-2 break-words text-sm text-gray-500">
                        {error}
                    </p>
                    <Link
                        href="/wasit"
                        className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-[#344F3A] px-4 py-2.5 text-sm text-white"
                    >
                        <ArrowLeft size={16} /> Kembali
                    </Link>
                </div>
            </main>
        );
    }

    if (!match || !currentGame) return null;

    const info = [
        {
            label: "Lapangan",
            value: match.lapangan_id?.nama_lapangan || "-",
            icon: MapPin,
        },
        {
            label: "Tanggal",
            value: match.tanggal_pertandingan || "-",
            icon: CalendarDays,
        },
        {
            label: "Waktu",
            value: match.waktu_pertandingan || "-",
            icon: Clock3,
        },
        {
            label: "Wasit Utama",
            value:
                match.penugasan_wasit?.find((w) => w.peran === "wasit_utama")
                    ?.nama || "-",
            icon: ShieldCheck,
        },
    ];

    return (
        <main className="min-h-screen w-full overflow-x-hidden bg-[#F7F9F6]">
            <div className="mx-auto w-full max-w-5xl space-y-4 px-3 py-5 sm:space-y-5 sm:px-6 sm:py-6">
                <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                        <Link
                            href="/wasit"
                            className="mb-3 inline-flex items-center gap-2 text-xs text-gray-500 hover:text-[#344F3A] sm:text-sm"
                        >
                            <ArrowLeft size={16} /> Kembali
                        </Link>

                        <h1 className="text-xl font-bold text-[#293D30] sm:text-2xl">
                            Live Score
                        </h1>
                        <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                            Kelola skor pertandingan.
                        </p>
                    </div>

                    <span
                        className={`w-fit rounded-full px-3 py-2 text-xs font-semibold ${status === "Berlangsung"
                            ? "bg-green-100 text-green-700"
                            : status === "Selesai"
                                ? "bg-gray-100 text-gray-600"
                                : "bg-amber-100 text-amber-700"
                            }`}
                    >
                        {status}
                    </span>
                </header>

                {error && (
                    <div className="break-words rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-600 sm:text-sm">
                        {error}
                    </div>
                )}

                <section className="rounded-xl border border-[#E1E6DC] bg-white p-4 sm:p-5">
                    <p className="text-xs text-gray-500">
                        {match.kelas_turnamen_id?.sektor || "-"} · {match.babak}
                    </p>

                    <h2 className="mt-1 break-words text-sm font-bold text-[#293D30] sm:text-base">
                        {match.turnamen?.nama || "-"}
                    </h2>

                    <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-4 sm:mt-5 sm:grid-cols-4 sm:gap-4">
                        {info.map((item) => {
                            const Icon = item.icon;

                            return (
                                <div key={item.label} className="min-w-0">
                                    <div className="flex items-center gap-1.5 text-[10px] text-gray-400 sm:gap-2 sm:text-xs">
                                        <Icon size={14} className="shrink-0 sm:size-[15px]" />
                                        <span>{item.label}</span>
                                    </div>

                                    <p className="mt-1.5 break-words text-xs font-medium text-[#344035] sm:mt-2 sm:text-sm">
                                        {item.value}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </section>

                <section className="overflow-hidden rounded-xl border border-[#E1E6DC] bg-white">
                    <div className="flex flex-col gap-3 border-b border-gray-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                        <div>
                            <h2 className="font-bold text-[#293D30]">
                                Papan Skor
                            </h2>
                            <p className="mt-1 text-xs text-gray-500">
                                Game pertandingan
                            </p>
                        </div>

                        <div className="grid grid-cols-3 gap-2 sm:flex">
                            {scores.map((game) => {
                                const terkunci = !bisaMainGame(game.nomor_game);

                                return (
                                    <button
                                        key={game.nomor_game}
                                        disabled={terkunci}
                                        onClick={() => {
                                            setGameAktif(game.nomor_game);
                                            setError("");
                                        }}
                                        className={`rounded-lg px-2 py-2.5 text-xs font-semibold transition sm:px-3 sm:py-2 ${gameAktif === game.nomor_game
                                            ? "bg-[#344F3A] text-white"
                                            : terkunci
                                                ? "cursor-not-allowed bg-gray-50 text-gray-300"
                                                : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                                            }`}
                                    >
                                        Game {game.nomor_game}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="p-3 sm:p-5">
                        <div className="mb-4 flex items-center justify-center text-center sm:mb-5">
                            <span className="rounded-full bg-gray-100 px-3 py-1 text-[10px] font-semibold text-gray-400 sm:text-xs">
                                GAME {gameAktif}
                            </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2.5 sm:gap-5">
                            {[1, 2].map((player) => {
                                const isFirst = player === 1;
                                const name = isFirst ? pemain1 : pemain2;
                                const score = isFirst
                                    ? currentGame.skor_peserta1
                                    : currentGame.skor_peserta2;

                                return (
                                    <div
                                        key={player}
                                        className="flex min-w-0 flex-col rounded-xl border border-[#E1E6DC] bg-[#FAFCF9] p-2.5 text-center sm:p-6"
                                    >
                                        <p className="flex min-h-10 items-center justify-center break-words text-xs font-semibold leading-5 text-[#344035] sm:min-h-12 sm:text-sm">
                                            {name}
                                        </p>

                                        <p className="my-3 text-5xl font-bold tabular-nums text-[#293D30] sm:my-5 sm:text-8xl">
                                            {score}
                                        </p>

                                        <button
                                            disabled={
                                                status !== "Berlangsung" ||
                                                saving ||
                                                !!winner ||
                                                !bisaMainGame(gameAktif) ||
                                                gameSelesai(currentGame) ||
                                                kemenangan.peserta1 >= 2 ||
                                                kemenangan.peserta2 >= 2
                                            }
                                            onClick={() =>
                                                addPoint(player as 1 | 2)
                                            }
                                            className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#344F3A] px-2 py-3 text-[11px] font-semibold text-white transition hover:bg-[#263D2C] disabled:cursor-not-allowed disabled:opacity-40 sm:gap-2 sm:px-3 sm:text-sm"
                                        >
                                            <Plus size={15} />
                                            Tambah Skor
                                        </button>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="mt-4 flex flex-col gap-2.5 border-t border-gray-100 pt-4 sm:mt-5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:pt-5">
                            <button
                                disabled={
                                    status !== "Berlangsung" ||
                                    saving ||
                                    !lastPoint ||
                                    lastPoint.game !== gameAktif ||
                                    !!winner
                                }
                                onClick={undoPoint}
                                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-xs text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto sm:text-sm"
                            >
                                <RotateCcw size={15} />
                                Undo Skor
                            </button>

                            {status === "Terjadwal" && (
                                <button
                                    disabled={saving}
                                    onClick={handleStart}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#344F3A] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#263D2C] disabled:opacity-50 sm:w-auto sm:text-sm"
                                >
                                    <Play size={16} />
                                    {saving ? "Memproses..." : "Mulai Pertandingan"}
                                </button>
                            )}
                        </div>

                        {winner && (
                            <div className="mt-4 rounded-lg bg-[#EDF3EA] p-3 text-xs font-semibold text-[#344F3A] sm:mt-5 sm:p-4 sm:text-sm">
                                <Trophy size={17} className="mr-2 inline" />
                                Pemenang: {winner}
                            </div>
                        )}

                        {saving && (
                            <p className="mt-3 text-center text-[10px] text-gray-400 sm:text-xs">
                                Menyimpan perubahan...
                            </p>
                        )}
                    </div>
                </section>

                <section className="rounded-xl border border-[#E1E6DC] bg-white p-4 sm:p-5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="font-bold text-[#293D30]">
                                Riwayat Pelanggaran
                            </h2>
                            <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                                Catatan pelanggaran pertandingan.
                            </p>
                        </div>

                        <button
                            disabled={status !== "Berlangsung" || !!winner}
                            onClick={() => setShowFaultForm(!showFaultForm)}
                            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 py-2.5 text-xs text-[#526253] transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto sm:text-sm"
                        >
                            <Plus size={15} />
                            Catat Pelanggaran
                        </button>
                    </div>

                    {showFaultForm && (
                        <div className="mt-4 grid min-w-0 gap-4 border-t border-gray-100 pt-4 sm:mt-5 sm:grid-cols-2 sm:pt-5">
                            <div className="min-w-0">
                                <label className="mb-2 block text-xs font-semibold text-gray-600">
                                    Pemain
                                </label>

                                <select
                                    value={selectedPlayer}
                                    onChange={(e) =>
                                        setSelectedPlayer(e.target.value)
                                    }
                                    className={inputClass}
                                >
                                    <option value={String(match.peserta1_pendaftaran_id)}>
                                        {pemain1}
                                    </option>

                                    <option value={String(match.peserta2_pendaftaran_id)}>
                                        {pemain2}
                                    </option>
                                </select>
                            </div>

                            <div className="min-w-0">
                                <label className="mb-2 block text-xs font-semibold text-gray-600">
                                    Jenis Pelanggaran
                                </label>

                                <select
                                    value={faultType}
                                    onChange={(e) =>
                                        setFaultType(e.target.value)
                                    }
                                    className={inputClass}
                                >
                                    <option>Fault Servis</option>
                                    <option>Fault Net</option>
                                    <option>Shuttlecock Keluar</option>
                                    <option>Peringatan</option>
                                    <option>Perilaku Tidak Sportif</option>
                                    <option>Lainnya</option>
                                </select>
                            </div>

                            <div className="flex flex-col-reverse gap-2 sm:col-span-2 sm:flex-row sm:justify-end">
                                <button
                                    onClick={() => setShowFaultForm(false)}
                                    disabled={savingFault}
                                    className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-xs text-gray-600 disabled:opacity-50 sm:w-auto sm:text-sm"
                                >
                                    Batal
                                </button>

                                <button
                                    onClick={addFault}
                                    disabled={savingFault}
                                    className="w-full rounded-lg bg-[#344F3A] px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-50 sm:w-auto sm:text-sm"
                                >
                                    {savingFault ? "Menyimpan..." : "Simpan"}
                                </button>
                            </div>
                        </div>
                    )}

                    <div className="mt-4 border-t border-gray-100 sm:mt-5">
                        {faults.length ? (
                            faults.map((fault) => {
                                const namaPemain =
                                    Number(fault.pemain_pendaftaran_id) ===
                                        Number(match.peserta1_pendaftaran_id)
                                        ? pemain1
                                        : Number(fault.pemain_pendaftaran_id) ===
                                            Number(match.peserta2_pendaftaran_id)
                                            ? pemain2
                                            : "Pemain tidak ditemukan";

                                return (
                                    <div
                                        key={fault.id}
                                        className="flex flex-col gap-2 border-b border-gray-100 py-3 last:border-0 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:py-4"
                                    >
                                        <div className="min-w-0">
                                            <p className="break-words text-xs font-semibold text-[#344035] sm:text-sm">
                                                <Flag
                                                    size={14}
                                                    className="mr-2 inline text-[#9A793D]"
                                                />
                                                {fault.jenis_pelanggaran}
                                            </p>

                                            <p className="mt-1 break-words text-xs text-gray-500">
                                                {namaPemain}
                                            </p>
                                        </div>

                                        <p className="text-[10px] text-gray-400 sm:shrink-0 sm:text-xs">
                                            Game {fault.nomor_game} ·{" "}
                                            {fault.waktu
                                                ? new Date(fault.waktu).toLocaleTimeString(
                                                    "id-ID",
                                                    {
                                                        hour: "2-digit",
                                                        minute: "2-digit",
                                                    }
                                                )
                                                : "-"}
                                        </p>
                                    </div>
                                );
                            })
                        ) : (
                            <p className="py-6 text-center text-xs text-gray-400 sm:text-sm">
                                Belum ada pelanggaran tercatat.
                            </p>
                        )}
                    </div>
                </section>

                <footer className="border-t border-[#E1E6DC] py-4 text-center text-[10px] text-gray-400 sm:text-xs">
                    © 2026 ShuttleHub. Badminton Information Platform.
                </footer>
            </div>
        </main>
    );
}