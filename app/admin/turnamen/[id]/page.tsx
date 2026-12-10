"use client";

import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, CalendarDays, Clock, Mail, MapPin, Phone, Trophy, Users } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { getTournamentById, TurnamenApi } from "@/lib/turnamen-api";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";

const statusLabels: Record<string, string> = {
    akan_datang: "Akan Datang",
    pendaftaran: "Pendaftaran Dibuka",
    pendaftaran_ditutup: "Pendaftaran Ditutup",
    berlangsung: "Sedang Berlangsung",
    selesai: "Selesai",
    dibatalkan: "Dibatalkan",
};

const statusStyles: Record<string, string> = {
    akan_datang: "border border-[#e1e6dc] bg-[#edf3ea] text-[#667366]",
    pendaftaran: "bg-[#e6efe5] text-[#426448]",
    pendaftaran_ditutup: "bg-[#f3ebdd] text-[#92713b]",
    berlangsung: "bg-[#426448] text-white",
    selesai: "bg-[#e1e6dc] text-[#667366]",
    dibatalkan: "bg-[#fbeae8] text-[#b3392f]",
};

const cardClass = "rounded-xl border border-[#e1e6dc] bg-white";

function formatDate(date?: string) {
    return date
        ? new Date(`${date.slice(0, 10)}T00:00:00`).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "long",
              year: "numeric",
          })
        : "-";
}

function formatRupiah(value: number) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(value);
}

type LapanganApi = {
    id: number;
    turnamen_id: number | { id: number } | null;
    nama_lapangan: string;
    status: string;
};

function CardTitle({
    icon: Icon,
    title,
    description,
}: {
    icon?: LucideIcon;
    title: string;
    description?: string;
}) {
    return (
        <div className="flex min-w-0 items-center gap-3">
            {Icon && (
                <Icon
                    size={20}
                    strokeWidth={1.8}
                    className="shrink-0 text-[#426448]"
                />
            )}

            <div className="min-w-0">
                <h2 className="text-sm font-semibold text-[#293d30] sm:text-base">
                    {title}
                </h2>

                {description && (
                    <p className="mt-1 text-xs text-[#667366] sm:text-sm">
                        {description}
                    </p>
                )}
            </div>
        </div>
    );
}

function PageShell({ children }: { children: ReactNode }) {
    return <AdminLayout title="Detail Turnamen">{children}</AdminLayout>;
}

export default function DetailTurnamenPage() {
    const { id: paramId } = useParams<{ id: string }>();
    const id = Number(paramId);
    const router = useRouter();

    const {
        data: tournament,
        isLoading,
        isError,
    } = useQuery<TurnamenApi>({
        queryKey: ["turnamen", id],
        queryFn: () => getTournamentById(id),
        enabled: Number.isInteger(id) && id > 0,
    });

    const { data: lapangan = [] } = useQuery<LapanganApi[]>({
        queryKey: ["lapangan", id],
        enabled: !!tournament,
        queryFn: async () => {
            const token = localStorage.getItem("token_admin");

            const res = await fetch(`${API_URL}/lapangan`, {
                headers: { Authorization: `Bearer ${token}` },
                cache: "no-store",
            });

            const result = await res.json();

            if (!res.ok) {
                throw new Error("Gagal mengambil lapangan.");
            }

            return (result.data || []).filter((item: LapanganApi) => {
                const turnamenId =
                    typeof item.turnamen_id === "object"
                        ? item.turnamen_id?.id
                        : item.turnamen_id;

                return Number(turnamenId) === id;
            });
        },
    });

    if (isLoading) {
        return (
            <PageShell>
                <div className="flex min-h-[300px] items-center justify-center text-center text-sm text-[#667366] sm:min-h-[400px]">
                    Memuat detail turnamen...
                </div>
            </PageShell>
        );
    }

    if (isError || !tournament) {
        return (
            <PageShell>
                <div className={`${cardClass} p-4 sm:p-5`}>
                    <p role="alert" className="text-sm text-[#b3392f]">
                        Gagal mengambil detail turnamen.
                    </p>

                    <button
                        type="button"
                        onClick={() => router.back()}
                        className="mt-3 inline-flex items-center justify-center rounded-lg border border-[#c9d6c6] px-3 py-2 text-sm font-medium text-[#426448] transition hover:bg-[#edf3ea]"
                    >
                        Kembali
                    </button>
                </div>
            </PageShell>
        );
    }

    const status = tournament.status;

    const gambarUrl = tournament.gambar
        ? tournament.gambar.startsWith("http")
            ? tournament.gambar
            : `${API_URL}${tournament.gambar}`
        : null;

    const jadwal = [
        ["Pendaftaran Dibuka", tournament.start_regist],
        ["Pendaftaran Ditutup", tournament.end_regist],
        ["Tanggal Mulai", tournament.tanggal_mulai],
        ["Tanggal Selesai", tournament.tanggal_berakhir],
    ];

    const kontak = [
        { label: "Nomor Telepon", value: tournament.tlp, icon: Phone },
        { label: "Email", value: tournament.email, icon: Mail },
    ];

    return (
        <PageShell>
            <div className="mx-auto w-full max-w-5xl space-y-5 pb-8 sm:space-y-7 sm:pb-10">
                <header className="min-w-0">
                    <button
                        type="button"
                        onClick={() => router.back()}
                        className="mb-3 inline-flex items-center gap-2 text-xs text-[#667366] transition hover:text-[#426448] sm:mb-4 sm:text-sm"
                    >
                        <ArrowLeft size={16} />
                        Kembali
                    </button>

                    <h1 className="text-xl font-semibold tracking-tight text-[#293d30] sm:text-2xl">
                        Detail Turnamen
                    </h1>

                    <p className="mt-1 text-xs text-[#667366] sm:text-sm">
                        Informasi lengkap turnamen.
                    </p>
                </header>

                <div className="min-w-0 space-y-5 sm:space-y-6">
                    <section className={`${cardClass} min-w-0 overflow-hidden`}>
                        {gambarUrl ? (
                            <img
                                src={gambarUrl}
                                alt={tournament.nama}
                                className="h-44 w-full object-cover sm:h-64 md:h-72"
                            />
                        ) : (
                            <div className="flex h-44 items-center justify-center bg-[#e6efe5] sm:h-64 md:h-72">
                                <Trophy
                                    size={40}
                                    strokeWidth={1.6}
                                    className="text-[#526b53] sm:h-12 sm:w-12"
                                />
                            </div>
                        )}

                        <div className="space-y-4 p-4 sm:space-y-5 sm:p-6">
                            <div className="flex flex-wrap items-center gap-2">
                                <span
                                    className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-medium sm:text-xs ${
                                        statusStyles[status] ||
                                        "bg-[#e1e6dc] text-[#667366]"
                                    }`}
                                >
                                    {statusLabels[status] || status}
                                </span>

                                <span className="text-[10px] text-[#667366] sm:text-xs">
                                    ID Turnamen: #{tournament.id}
                                </span>
                            </div>

                            <h2 className="break-words text-xl font-semibold tracking-tight text-[#293d30] sm:text-2xl">
                                {tournament.nama}
                            </h2>

                            <div className="flex min-w-0 gap-3 border-t border-[#e1e6dc] pt-4">
                                <MapPin
                                    size={19}
                                    strokeWidth={1.8}
                                    className="mt-0.5 shrink-0 text-[#426448]"
                                />

                                <div className="min-w-0">
                                    <p className="break-words text-sm font-medium text-[#293d30] sm:text-base">
                                        {tournament.venue}
                                    </p>

                                    <p className="mt-1 break-words text-xs leading-relaxed text-[#667366] sm:text-sm">
                                        {tournament.alamat ||
                                            "Alamat belum tersedia"}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className={`${cardClass} p-4 sm:p-6`}>
                        <div className="mb-4 sm:mb-5">
                            <CardTitle
                                icon={CalendarDays}
                                title="Jadwal Turnamen"
                            />
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
                            {jadwal.map(([label, date]) => (
                                <div
                                    key={label}
                                    className="min-w-0 border-b border-[#e1e6dc] pb-3 last:border-b-0 sm:border-b sm:pb-3"
                                >
                                    <p className="mb-2 flex items-center gap-2 text-xs text-[#667366]">
                                        <Clock size={14} />
                                        {label}
                                    </p>

                                    <p className="break-words text-sm font-medium text-[#293d30]">
                                        {formatDate(date as string)}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className={`${cardClass} p-4 sm:p-6`}>
                        <div className="mb-4 sm:mb-5">
                            <CardTitle title="Informasi Kontak" />
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
                            {kontak.map(({ label, value, icon: Icon }) => (
                                <div
                                    key={label}
                                    className="flex min-w-0 items-center gap-3"
                                >
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#e6efe5] text-[#426448] sm:h-10 sm:w-10">
                                        <Icon
                                            size={18}
                                            strokeWidth={1.8}
                                        />
                                    </div>

                                    <div className="min-w-0">
                                        <p className="text-xs text-[#667366]">
                                            {label}
                                        </p>

                                        <p className="mt-1 break-all text-sm font-medium text-[#293d30]">
                                            {value || "-"}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className={`${cardClass} min-w-0 overflow-hidden`}>
                        <div className="border-b border-[#e1e6dc] p-4 sm:p-5">
                            <CardTitle
                                icon={Users}
                                title="Kategori Turnamen"
                            />
                        </div>

                        {tournament.kelas_turnamen?.length ? (
                            <div className="w-full overflow-x-auto">
                                <table className="w-full min-w-[520px] text-left text-sm">
                                    <thead className="border-b border-[#e1e6dc] bg-[#edf3ea] text-xs font-medium text-[#667366]">
                                        <tr>
                                            {[
                                                "Sektor",
                                                "Kategori Usia",
                                                "Harga",
                                                "Kapasitas",
                                            ].map((item) => (
                                                <th
                                                    key={item}
                                                    className="whitespace-nowrap px-4 py-3 sm:px-5"
                                                >
                                                    {item}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-[#e1e6dc]">
                                        {tournament.kelas_turnamen.map(
                                            (item) => (
                                                <tr
                                                    key={item.id}
                                                    className="transition hover:bg-[#edf3ea]"
                                                >
                                                    <td className="whitespace-nowrap px-4 py-3.5 font-medium text-[#293d30] sm:px-5 sm:py-4">
                                                        {item.sektor}
                                                    </td>

                                                    <td className="whitespace-nowrap px-4 py-3.5 text-[#293d30] sm:px-5 sm:py-4">
                                                        {item.kategori_usia}
                                                    </td>

                                                    <td className="whitespace-nowrap px-4 py-3.5 text-[#293d30] sm:px-5 sm:py-4">
                                                        {formatRupiah(
                                                            Number(item.harga)
                                                        )}
                                                    </td>

                                                    <td className="whitespace-nowrap px-4 py-3.5 text-[#293d30] sm:px-5 sm:py-4">
                                                        {item.kapasitas}
                                                    </td>
                                                </tr>
                                            )
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <p className="px-4 py-10 text-center text-xs text-[#667366] sm:px-5 sm:py-12 sm:text-sm">
                                Belum ada kategori turnamen.
                            </p>
                        )}
                    </section>

                    <section className={`${cardClass} p-4 sm:p-6`}>
                        <div className="mb-4 sm:mb-5">
                            <CardTitle
                                icon={MapPin}
                                title="Lapangan Pertandingan"
                                description="Daftar lapangan turnamen."
                            />
                        </div>

                        {lapangan.length ? (
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                {lapangan.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex min-w-0 items-center justify-between gap-3 rounded-lg border border-[#e1e6dc] p-3.5 sm:p-4"
                                    >
                                        <span className="min-w-0 break-words text-sm font-medium text-[#293d30]">
                                            {item.nama_lapangan}
                                        </span>

                                        <span
                                            className={`inline-flex shrink-0 rounded-full px-2.5 py-1 text-[10px] font-medium sm:text-xs ${
                                                item.status === "aktif"
                                                    ? "bg-[#e6efe5] text-[#426448]"
                                                    : "bg-[#fbeae8] text-[#b3392f]"
                                            }`}
                                        >
                                            {item.status === "aktif"
                                                ? "Aktif"
                                                : "Nonaktif"}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="py-5 text-center text-xs text-[#667366] sm:text-sm">
                                Belum ada lapangan untuk turnamen ini.
                            </p>
                        )}
                    </section>
                </div>
            </div>
        </PageShell>
    );
}