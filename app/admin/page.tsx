"use client";

import { Users, Trophy, ClipboardList, Newspaper, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import AdminLayout from "@/components/admin/AdminLayout";
import TurnamenTable from "@/components/admin/turnamen/TurnamenTable";
import PendaftaranTable from "@/components/admin/pendaftaran/PendaftaranTable";
import { getTournaments } from "@/lib/turnamen-api";
import { getRegistrations } from "@/lib/registration-api";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";

export default function AdminDashboard() {
    const {
        data: tournaments = [],
        isLoading,
        isError,
    } = useQuery({
        queryKey: ["turnamen"],
        queryFn: getTournaments,
    });

    const {
        data: registrations = [],
        isLoading: isLoadingRegistrations,
        isError: isErrorRegistrations,
    } = useQuery({
        queryKey: [
            "pendaftaran-dashboard",
            tournaments.map((item) => item.id),
        ],
        queryFn: async () => {
            const token = localStorage.getItem("token_admin");

            const results = await Promise.all(
                tournaments.map((tournament) =>
                    getRegistrations(
                        tournament.id,
                        1,
                        5,
                        token || undefined
                    )
                )
            );

            return results
                .flatMap((result) => result.data)
                .sort(
                    (a, b) =>
                        new Date(b.tanggal_daftar).getTime() -
                        new Date(a.tanggal_daftar).getTime()
                )
                .slice(0, 5);
        },
        enabled: tournaments.length > 0,
    });

    const {
        data: totalPendaftaran = 0,
        isLoading: isLoadingPendaftaran,
        isError: isErrorPendaftaran,
    } = useQuery({
        queryKey: [
            "total-pendaftaran-dashboard",
            tournaments.map((item) => item.id),
        ],
        queryFn: async () => {
            const token = localStorage.getItem("token_admin");

            const results = await Promise.all(
                tournaments.map((tournament) =>
                    getRegistrations(
                        tournament.id,
                        1,
                        1,
                        token || undefined
                    )
                )
            );

            return results.reduce(
                (total, result) => total + result.meta.total,
                0
            );
        },
        enabled: tournaments.length > 0,
    });

    const {
        data: totalPemain = 0,
        isLoading: isLoadingPemain,
        isError: isErrorPemain,
    } = useQuery({
        queryKey: ["total-pemain-dashboard"],
        queryFn: async () => {
            const response = await fetch(`${API_URL}/players`, {
                cache: "no-store",
            });

            if (!response.ok) {
                throw new Error("Gagal mengambil data pemain");
            }

            const result = await response.json();
            return result.data.length;
        },
    });

    const {
        data: totalBerita = 0,
        isLoading: isLoadingBerita,
        isError: isErrorBerita,
    } = useQuery({
        queryKey: ["total-berita-dashboard"],
        queryFn: async () => {
            const response = await fetch(`${API_URL}/articles`, {
                cache: "no-store",
            });

            if (!response.ok) {
                throw new Error("Gagal mengambil data berita");
            }

            const result = await response.json();
            return result.total ?? result.data.length;
        },
    });

    const statistics = [
        {
            label: "Total Pemain",
            value: totalPemain,
            description: "Seluruh pemain terdaftar",
            icon: Users,
            iconColor: "bg-[#E6EFE5] text-[#426448]",
            isLoading: isLoadingPemain,
            isError: isErrorPemain,
        },
        {
            label: "Total Turnamen",
            value: tournaments.length,
            description: "Seluruh turnamen",
            icon: Trophy,
            iconColor: "bg-[#F3EBDD] text-[#92713B]",
            isLoading,
            isError,
        },
        {
            label: "Pendaftaran",
            value: totalPendaftaran,
            description: "Seluruh pendaftaran masuk",
            icon: ClipboardList,
            iconColor: "bg-[#E8ECE5] text-[#526B53]",
            isLoading: isLoadingPendaftaran,
            isError: isErrorPendaftaran,
        },
        {
            label: "Total Berita",
            value: totalBerita,
            description: "Seluruh berita diterbitkan",
            icon: Newspaper,
            iconColor: "bg-[#EDEAE2] text-[#766B52]",
            isLoading: isLoadingBerita,
            isError: isErrorBerita,
        },
    ];

    return (
        <AdminLayout title="Dashboard">
            <div className="mx-auto w-full max-w-7xl space-y-6 pb-8 sm:space-y-7 sm:pb-10">
                <section>
                    <h1 className="text-xl font-bold tracking-tight text-[#293D30] sm:text-2xl">
                        Dashboard
                    </h1>

                    <p className="mt-1 text-xs leading-relaxed text-[#788478] sm:text-sm">
                        Pantau perkembangan aktivitas ShuttleHub.
                    </p>
                </section>

                <section className="space-y-3 sm:space-y-4">
                    <div>
                        <h2 className="text-sm font-semibold text-[#293D30] sm:text-base">
                            Ringkasan Aktivitas
                        </h2>

                        <p className="mt-1 text-xs text-[#849084] sm:text-sm">
                            Gambaran data pemain, turnamen, pendaftaran, dan berita.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                        {statistics.map((item) => {
                            const Icon = item.icon;

                            return (
                                <div
                                    key={item.label}
                                    className="min-w-0 rounded-xl border border-[#E1E6DC] bg-white p-3.5 transition hover:border-[#C9D6C6] sm:p-5"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <p className="min-w-0 text-xs font-medium leading-snug text-[#788478] sm:text-sm">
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
                                                size={19}
                                                strokeWidth={1.8}
                                                className="hidden sm:block"
                                            />
                                        </div>
                                    </div>

                                    <p className="mt-3 text-2xl font-semibold tracking-tight text-[#293D30] sm:mt-4 sm:text-3xl">
                                        {item.isLoading
                                            ? "..."
                                            : item.isError
                                                ? "—"
                                                : item.value.toLocaleString("id-ID")}
                                    </p>

                                    <p className="mt-1 text-[10px] leading-relaxed text-[#849084] sm:text-xs">
                                        {item.isError
                                            ? "Data belum tersedia"
                                            : item.description}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </section>

                <section className="space-y-3 sm:space-y-4">
                    <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                            <h2 className="text-sm font-semibold text-[#293D30] sm:text-base">
                                Turnamen
                            </h2>

                            <p className="mt-1 text-xs text-[#849084] sm:text-sm">
                                Daftar turnamen yang dikelola.
                            </p>
                        </div>

                        <Link
                            href="/admin/turnamen"
                            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#DCE4D8] px-2.5 py-2 text-xs font-medium text-[#426448] transition hover:bg-[#EDF3EA] sm:gap-2 sm:px-3 sm:text-sm"
                        >
                            Lihat Semua
                            <ArrowRight size={14} />
                        </Link>
                    </div>

                    <div className="w-full overflow-hidden rounded-xl border border-[#E1E6DC] bg-white">
                        <div className="w-full overflow-x-auto">
                            <TurnamenTable
                                tournaments={tournaments}
                                isLoading={isLoading}
                                isError={isError}
                                isPreview
                            />
                        </div>
                    </div>
                </section>

                <section className="space-y-3 sm:space-y-4">
                    <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                            <h2 className="text-sm font-semibold text-[#293D30] sm:text-base">
                                Pendaftaran Terbaru
                            </h2>

                            <p className="mt-1 text-xs text-[#849084] sm:text-sm">
                                Lima pendaftaran terakhir yang masuk.
                            </p>
                        </div>

                        <Link
                            href="/admin/pendaftaran"
                            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#DCE4D8] px-2.5 py-2 text-xs font-medium text-[#426448] transition hover:bg-[#EDF3EA] sm:gap-2 sm:px-3 sm:text-sm"
                        >
                            Lihat Semua
                            <ArrowRight size={14} />
                        </Link>
                    </div>

                    <div className="w-full overflow-hidden rounded-xl border border-[#E1E6DC] bg-white">
                        <div className="w-full overflow-x-auto">
                            <PendaftaranTable
                                registrations={registrations}
                                tournaments={tournaments}
                                isLoading={isLoadingRegistrations}
                                isError={isErrorRegistrations}
                                isPreview
                            />
                        </div>
                    </div>
                </section>

            </div>
        </AdminLayout>
    );
}