"use client";

import { useEffect, useState } from "react";
import { Trophy, Clock, CheckCircle2, FileText } from "lucide-react";

import AdminLayout from "@/components/admin/AdminLayout";
import PertandinganTable, {
    Match,
} from "@/components/admin/pertandingan/PertandinganTable";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";

type ApiPeserta = {
    nama_lengkap: string;
    nama_panggilan?: string;
    urutan_pemain: number;
};

type ApiPertandingan = {
    id: number;
    babak: string;
    nomor_pertandingan: number;
    tanggal_pertandingan: string | null;
    waktu_pertandingan: string | null;
    status_pertandingan:
    | "belum_dimulai"
    | "berlangsung"
    | "selesai"
    | "ditunda"
    | "dibatalkan";
    status_publikasi: "draft" | "published";
    kelas_turnamen_id: {
        id: number;
        sektor: string;
        kategori_usia: string;
        turnamen_id: number;
    };
    lapangan_id: {
        id: number;
        nama_lapangan: string;
    } | null;
    turnamen: {
        id: number;
        nama: string;
    } | null;
    peserta1: ApiPeserta[];
    peserta2: ApiPeserta[];
    penugasan_wasit: {
        id: number;
        peran: "wasit_utama" | "service_judge" | "hakim_garis";
        wasit_id: number;
        nama: string;
    }[];
};

function formatPeserta(peserta: ApiPeserta[]) {
    if (!peserta || peserta.length === 0) {
        return "Menunggu lawan";
    }

    return [...peserta]
        .sort((a, b) => a.urutan_pemain - b.urutan_pemain)
        .map((item) => item.nama_panggilan || item.nama_lengkap)
        .join(" & ");
}

function formatTanggal(tanggal: string) {
    const date = new Date(tanggal);

    return date.toLocaleDateString("id-ID", {
        timeZone: "Asia/Jakarta",
        day: "numeric",
        month: "long",
        year: "numeric",
    });
}

function formatStatus(
    status: ApiPertandingan["status_pertandingan"]
): Match["status"] {
    const statusMap: Record<
        ApiPertandingan["status_pertandingan"],
        Match["status"]
    > = {
        belum_dimulai: "Terjadwal",
        berlangsung: "Berlangsung",
        selesai: "Selesai",
        ditunda: "Ditunda",
        dibatalkan: "Dibatalkan",
    };

    return statusMap[status] || "Terjadwal";
}

function mapPertandingan(item: ApiPertandingan): Match {
    return {
        id: item.id,
        turnamen: item.turnamen?.nama || "Turnamen",
        matchKe: item.nomor_pertandingan,
        sektor: item.kelas_turnamen_id
            ? `${item.kelas_turnamen_id.sektor} ${item.kelas_turnamen_id.kategori_usia}`
            : "-",
        babak: item.babak || "-",
        pemain1: formatPeserta(item.peserta1),
        pemain2: formatPeserta(item.peserta2),
        penugasan_wasit: item.penugasan_wasit || [],
        court: item.lapangan_id?.nama_lapangan || "Belum ditentukan",
        tanggal: item.tanggal_pertandingan
            ? formatTanggal(item.tanggal_pertandingan)
            : "-",
        waktu: item.waktu_pertandingan || "-",
        status: formatStatus(item.status_pertandingan),
        status_publikasi: item.status_publikasi || "draft",
    };
}

export default function PertandinganPage() {
    const [matches, setMatches] = useState<Match[]>([]);
    const [search, setSearch] = useState("");
    const [filterStatus, setFilterStatus] = useState("Semua Status");
    const [loading, setLoading] = useState(true);
    const [publishingId, setPublishingId] = useState<number | null>(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const fetchPertandingan = async (showLoading = true) => {
        try {
            if (showLoading) setLoading(true);

            setError("");

            const token = localStorage.getItem("token_admin");

            const response = await fetch(`${API_URL}/pertandingan`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    ...(token
                        ? { Authorization: `Bearer ${token}` }
                        : {}),
                },
                cache: "no-store",
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Gagal mengambil data pertandingan."
                );
            }

            const data: ApiPertandingan[] = Array.isArray(result)
                ? result
                : result.data || [];

            setMatches(data.map(mapPertandingan));
            console.log("Total pertandingan dari API:", data.length);
            console.log("Data pertandingan:", data);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Terjadi kesalahan saat mengambil data."
            );
        } finally {
            if (showLoading) setLoading(false);
        }
    };

    useEffect(() => {
        fetchPertandingan();
    }, []);

    const handlePublish = async (id: number) => {
        const yakin = window.confirm(
            "Publish pertandingan ini? Pertandingan akan ditampilkan di halaman publik."
        );

        if (!yakin) return;

        try {
            setPublishingId(id);
            setError("");
            setSuccess("");

            const token = localStorage.getItem("token_admin");

            const response = await fetch(
                `${API_URL}/pertandingan/${id}/publish`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        ...(token
                            ? { Authorization: `Bearer ${token}` }
                            : {}),
                    },
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Gagal memublikasikan pertandingan."
                );
            }

            setSuccess(
                result.message || "Pertandingan berhasil dipublikasikan."
            );

            await fetchPertandingan(false);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Terjadi kesalahan saat publish pertandingan."
            );
        } finally {
            setPublishingId(null);
        }
    };

    const statistics = [
        {
            label: "Total Pertandingan",
            value: matches.length,
            description: "Seluruh pertandingan",
            Icon: Trophy,
            iconColor: "bg-[#e6efe5] text-[#426448]",
        },
        {
            label: "Draft",
            value: matches.filter(
                (match) => match.status_publikasi === "draft"
            ).length,
            description: "Belum ditampilkan",
            Icon: FileText,
            iconColor: "bg-[#f3ebdd] text-[#92713b]",
        },
        {
            label: "Berlangsung",
            value: matches.filter(
                (match) => match.status === "Berlangsung"
            ).length,
            description: "Sedang dimainkan",
            Icon: Clock,
            iconColor: "bg-[#f3ebdd] text-[#92713b]",
        },
        {
            label: "Selesai",
            value: matches.filter(
                (match) => match.status === "Selesai"
            ).length,
            description: "Pertandingan selesai",
            Icon: CheckCircle2,
            iconColor: "bg-[#e8ece5] text-[#526b53]",
        },
    ];

    return (
        <AdminLayout title="Kelola Pertandingan">
            <div className="mx-auto w-full min-w-0 max-w-7xl space-y-6 pb-8 sm:space-y-7 sm:pb-10">
                <header className="min-w-0">
                    <h1 className="text-xl font-semibold tracking-tight text-[#293d30] sm:text-2xl">
                        Kelola Pertandingan
                    </h1>

                    <p className="mt-1 text-xs text-[#667366] sm:text-sm">
                        Atur jadwal, pemain, wasit, lapangan, dan publikasi pertandingan.
                    </p>
                </header>

                <section className="min-w-0 space-y-4">
                    <div>
                        <h2 className="text-sm font-semibold text-[#293d30] sm:text-base">
                            Ringkasan Pertandingan
                        </h2>

                        <p className="mt-1 text-xs text-[#667366] sm:text-sm">
                            Pantau pertandingan dan status publikasinya.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                        {statistics.map((item) => {
                            const Icon = item.Icon;

                            return (
                                <div
                                    key={item.label}
                                    className="min-w-0 rounded-xl border border-[#e1e6dc] bg-white p-3.5 transition hover:border-[#c9d6c6] sm:p-5"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <p className="min-w-0 text-xs font-medium leading-snug text-[#667366] sm:text-sm">
                                            {item.label}
                                        </p>

                                        <div
                                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:h-10 sm:w-10 ${item.iconColor}`}
                                        >
                                            <Icon
                                                size={17}
                                                strokeWidth={1.8}
                                                className="sm:hidden"
                                            />
                                            <Icon
                                                size={20}
                                                strokeWidth={1.8}
                                                className="hidden sm:block"
                                            />
                                        </div>
                                    </div>

                                    <p className="mt-3 text-xl font-semibold tracking-tight text-[#293d30] sm:mt-4 sm:text-2xl">
                                        {item.value.toLocaleString("id-ID")}
                                    </p>

                                    <p className="mt-1 text-[10px] text-[#849084] sm:text-xs">
                                        {item.description}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </section>

                <section className="min-w-0 space-y-4">
                    <div>
                        <h2 className="text-sm font-semibold text-[#293d30] sm:text-base">
                            Daftar Pertandingan
                        </h2>

                        <p className="mt-1 text-xs text-[#667366] sm:text-sm">
                            Kelola pertandingan yang dibuat melalui Draw Bracket.
                        </p>
                    </div>

                    {error && (
                        <div className="break-words rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 sm:p-4 sm:text-sm">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="break-words rounded-lg border border-[#c9d6c6] bg-[#e6efe5] p-3 text-xs text-[#426448] sm:p-4 sm:text-sm">
                            {success}
                        </div>
                    )}

                    <div className="w-full min-w-0">
                        <PertandinganTable
                            matches={matches}
                            search={search}
                            onSearchChange={setSearch}
                            filterStatus={filterStatus}
                            onFilterStatusChange={setFilterStatus}
                            loading={loading}
                            onPublish={handlePublish}
                            publishingId={publishingId}
                        />
                    </div>
                </section>
            </div>
        </AdminLayout>
    );
}