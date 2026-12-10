"use client";

import { useEffect, useState } from "react";
import { Radio, CircleCheck, Clock3, ClipboardList } from "lucide-react";
import WasitHero from "@/components/wasit/WasitHero";
import WasitNavbar from "@/components/wasit/WasitNavbar";
import WasitPertandinganList, { Match } from "@/components/wasit/WasitPertandinganList";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";

type Peserta = {
    nama_lengkap?: string;
    nama_panggilan?: string;
};

type PenugasanWasit = {
    wasit_id: number;
    peran: string;
    nama?: string;
};

type PertandinganApi = {
    id: number;
    babak: string;
    tanggal_pertandingan: string;
    waktu_pertandingan: string;
    status_pertandingan: string;
    status_publikasi: string;

    peserta1_pendaftaran_id: number;
    peserta2_pendaftaran_id: number;
    pemenang_pendaftaran_id?: number | null;

    kelas_turnamen_id?: {
        sektor: string;
    };

    lapangan_id?: {
        nama_lapangan: string;
    };

    turnamen?: {
        nama: string;
    };

    peserta1?: Peserta[];
    peserta2?: Peserta[];

    penugasan_wasit?: PenugasanWasit[];
};

function getTokenPayload(token: string) {
    try {
        const payload = token.split(".")[1];

        if (!payload) return null;

        const base64 = payload
            .replace(/-/g, "+")
            .replace(/_/g, "/");

        return JSON.parse(
            atob(
                base64.padEnd(
                    Math.ceil(base64.length / 4) * 4,
                    "="
                )
            )
        );
    } catch {
        return null;
    }
}

function namaPeserta(peserta?: Peserta[]) {
    if (!peserta || peserta.length === 0) {
        return "Menunggu peserta";
    }

    return peserta
        .map(
            (item) =>
                item.nama_panggilan ||
                item.nama_lengkap ||
                "-"
        )
        .join(" / ");
}

function formatTanggal(tanggal: string) {
    return new Date(tanggal).toLocaleDateString("id-ID", {
        timeZone: "Asia/Jakarta",
        day: "numeric",
        month: "long",
        year: "numeric",
    });
}

function formatStatus(status: string): Match["status"] {
    if (status === "berlangsung") return "Berlangsung";
    if (status === "selesai") return "Selesai";

    return "Terjadwal";
}

export default function WasitDashboard() {
    const [matches, setMatches] = useState<Match[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function fetchMatches() {
            try {
                const token = localStorage.getItem("token_wasit");

                if (!token) {
                    throw new Error("Silakan login terlebih dahulu.");
                }

                const payload = getTokenPayload(token);
                const wasitId = Number(payload?.id);

                if (!wasitId || payload?.role !== "wasit") {
                    throw new Error(
                        "Data akun wasit tidak valid. Silakan login kembali."
                    );
                }

                const response = await fetch(
                    `${API_URL}/pertandingan`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                        cache: "no-store",
                    }
                );

                if (!response.ok) {
                    const message = await response.text();

                    throw new Error(
                        `Gagal mengambil pertandingan (${response.status}): ${message}`
                    );
                }

                const result = await response.json();
                const data: PertandinganApi[] = result.data || [];

                const assignedMatches = data.filter((match) =>
                    match.penugasan_wasit?.some(
                        (item) =>
                            Number(item.wasit_id) === wasitId
                    )
                );

                const mappedMatches: Match[] = assignedMatches.map(
                    (match) => {
                        const tugas = match.penugasan_wasit?.find(
                            (item) =>
                                Number(item.wasit_id) === wasitId
                        );

                        return {
                            id: match.id,
                            turnamen: match.turnamen?.nama || "-",
                            sektor:
                                match.kelas_turnamen_id?.sektor || "-",
                            babak: match.babak || "-",
                            pemain1: namaPeserta(match.peserta1),
                            pemain2: namaPeserta(match.peserta2),
                            court:
                                match.lapangan_id?.nama_lapangan || "-",

                            tanggal: match.tanggal_pertandingan
                                ? formatTanggal(
                                      match.tanggal_pertandingan
                                  )
                                : "-",

                            waktu: match.waktu_pertandingan
                                ? `${match.waktu_pertandingan.slice(0, 5)} WIB`
                                : "-",

                            tanggalJadwal: match.tanggal_pertandingan,
                            waktuJadwal: match.waktu_pertandingan,

                            status: formatStatus(
                                match.status_pertandingan
                            ),

                            peran: tugas?.peran || "-",

                            pemenang:
                                match.pemenang_pendaftaran_id == null
                                    ? null
                                    : Number(
                                          match.pemenang_pendaftaran_id
                                      ) ===
                                      Number(
                                          match.peserta1_pendaftaran_id
                                      )
                                    ? "pemain1"
                                    : Number(
                                          match.pemenang_pendaftaran_id
                                      ) ===
                                      Number(
                                          match.peserta2_pendaftaran_id
                                      )
                                    ? "pemain2"
                                    : null,
                        };
                    }
                );

                setMatches(mappedMatches);
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Terjadi kesalahan saat mengambil data."
                );
            } finally {
                setLoading(false);
            }
        }

        fetchMatches();
    }, []);

    const berlangsung = matches.filter(
        (match) => match.status === "Berlangsung"
    );

    const terjadwal = matches.filter(
        (match) => match.status === "Terjadwal"
    );

    const selesai = matches.filter(
        (match) => match.status === "Selesai"
    );

    const statistics = [
        {
            label: "Total Pertandingan",
            value: matches.length,
            Icon: ClipboardList,
            color: "bg-[#EEF3EE] text-[#344F3A]",
        },
        {
            label: "Berlangsung",
            value: berlangsung.length,
            Icon: Radio,
            color: "bg-[#EAF5ED] text-[#39834C]",
        },
        {
            label: "Terjadwal",
            value: terjadwal.length,
            Icon: Clock3,
            color: "bg-[#F8F2E7] text-[#B18438]",
        },
        {
            label: "Selesai",
            value: selesai.length,
            Icon: CircleCheck,
            color: "bg-[#EFF1F3] text-[#64748B]",
        },
    ];

    return (
        <main className="min-h-screen w-full overflow-x-hidden bg-[#F7F8F6]">
            <WasitNavbar />

            <WasitHero />

            <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:space-y-8 sm:px-6 sm:py-8 lg:px-8">
                <section className="min-w-0">
                    <div className="mb-4">
                        <h3 className="text-base font-semibold text-[#26382B] sm:text-lg">
                            Ringkasan Pertandingan
                        </h3>

                        <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                            Informasi pertandingan yang ditugaskan.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                        {statistics.map((item) => {
                            const Icon = item.Icon;

                            return (
                                <div
                                    key={item.label}
                                    className="min-w-0 rounded-xl border border-gray-200/80 bg-white p-3 sm:p-5"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="min-w-0">
                                            <p className="text-[11px] leading-snug text-gray-500 sm:text-xs">
                                                {item.label}
                                            </p>

                                            <p className="mt-2 text-xl font-bold text-[#344035] sm:text-2xl">
                                                {item.value}
                                            </p>
                                        </div>

                                        <div
                                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg sm:h-11 sm:w-11 sm:rounded-xl ${item.color}`}
                                        >
                                            <Icon
                                                size={18}
                                                className="sm:h-5 sm:w-5"
                                            />
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>

                <section className="min-w-0">
                    {loading ? (
                        <div className="rounded-xl border border-gray-200 bg-white p-6 text-center text-sm text-gray-500 sm:p-10">
                            Memuat pertandingan...
                        </div>
                    ) : error ? (
                        <div className="break-words rounded-xl border border-red-200 bg-white p-4 text-sm text-red-600 sm:p-5">
                            {error}
                        </div>
                    ) : matches.length === 0 ? (
                        <div className="rounded-xl border border-gray-200 bg-white p-6 text-center sm:p-10">
                            <p className="text-sm font-medium text-[#344035] sm:text-base">
                                Belum ada pertandingan
                            </p>

                            <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                                Pertandingan yang ditugaskan akan muncul di sini.
                            </p>
                        </div>
                    ) : (
                        <WasitPertandinganList matches={matches} />
                    )}
                </section>

                <footer className="border-t border-gray-200 py-4 text-center sm:py-5">
                    <p className="text-[11px] text-gray-400 sm:text-xs">
                        © 2026 ShuttleHub. Hak cipta dilindungi.
                    </p>
                </footer>
            </div>
        </main>
    );
}