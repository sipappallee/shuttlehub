"use client";

import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Trophy, Plus, Clock3, CircleCheck, Radio } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { getTournaments } from "@/lib/turnamen-api";
import TurnamenTable from "@/components/admin/turnamen/TurnamenTable";

function SectionHeader({
    title,
    description,
    action,
}: {
    title: string;
    description?: string;
    action?: ReactNode;
}) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
                <h2 className="text-sm font-semibold text-[#293d30] sm:text-base">
                    {title}
                </h2>

                {description && (
                    <p className="mt-1 text-xs text-[#667366] sm:text-sm">
                        {description}
                    </p>
                )}
            </div>

            {action}
        </div>
    );
}

function StatCard({
    label,
    value,
    description,
    icon: Icon,
    iconColor,
    isLoading,
    isError,
}: {
    label: string;
    value: number;
    description: string;
    icon: LucideIcon;
    iconColor: string;
    isLoading?: boolean;
    isError?: boolean;
}) {
    return (
        <div className="min-w-0 rounded-xl border border-[#e1e6dc] bg-white p-3.5 transition hover:border-[#c9d6c6] sm:p-5">
            <div className="flex items-start justify-between gap-2">
                <p className="min-w-0 text-xs font-medium leading-snug text-[#667366] sm:text-sm">
                    {label}
                </p>

                <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:h-10 sm:w-10 ${iconColor}`}
                >
                    <Icon size={17} strokeWidth={1.8} className="sm:hidden" />
                    <Icon size={20} strokeWidth={1.8} className="hidden sm:block" />
                </div>
            </div>

            <p className="mt-3 text-2xl font-semibold tracking-tight text-[#293d30] sm:mt-4 sm:text-3xl">
                {isLoading
                    ? "..."
                    : isError
                        ? "—"
                        : value.toLocaleString("id-ID")}
            </p>

            <p className="mt-1 text-[10px] leading-relaxed text-[#667366] sm:text-xs">
                {isError ? "Data belum tersedia" : description}
            </p>
        </div>
    );
}

export default function TurnamenPage() {
    const {
        data: tournaments = [],
        isLoading,
        isError,
    } = useQuery({
        queryKey: ["turnamen"],
        queryFn: getTournaments,
    });

    const statistics = [
        {
            label: "Total Turnamen",
            value: tournaments.length,
            description: "Seluruh turnamen",
            icon: Trophy,
            iconColor: "bg-[#E6EFE5] text-[#426448]",
        },
        {
            label: "Pendaftaran",
            value: tournaments.filter(
                (item) => item.status === "pendaftaran"
            ).length,
            description: "Sedang dibuka",
            icon: Clock3,
            iconColor: "bg-[#F3EBDD] text-[#92713B]",
        },
        {
            label: "Berlangsung",
            value: tournaments.filter(
                (item) => item.status === "berlangsung"
            ).length,
            description: "Sedang berjalan",
            icon: Radio,
            iconColor: "bg-[#E8ECE5] text-[#526B53]",
        },
        {
            label: "Selesai",
            value: tournaments.filter(
                (item) => item.status === "selesai"
            ).length,
            description: "Telah diselesaikan",
            icon: CircleCheck,
            iconColor: "bg-[#EDEAE2] text-[#766B52]",
        },
    ];

    return (
        <AdminLayout title="Kelola Turnamen">
            <div className="mx-auto w-full max-w-7xl space-y-6 pb-8 sm:space-y-8 sm:pb-10">
                <header className="flex min-w-0 flex-col justify-between gap-3 sm:flex-row sm:items-end sm:gap-4">
                    <div className="min-w-0">
                        <h1 className="text-xl font-semibold tracking-tight text-[#293d30] sm:text-2xl">
                            Kelola Turnamen
                        </h1>

                        <p className="mt-1 text-xs leading-relaxed text-[#667366] sm:text-sm">
                            Atur informasi dan kategori turnamen.
                        </p>
                    </div>

                    <Link
                        href="/admin/turnamen/tambah"
                        className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-[#426448] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#526b53] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#426448] sm:w-auto"
                    >
                        <Plus size={16} />
                        Tambah Turnamen
                    </Link>
                </header>

                <section className="space-y-3 sm:space-y-4">
                    <SectionHeader
                        title="Ringkasan Turnamen"
                        description="Gambaran status seluruh turnamen."
                    />

                    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                        {statistics.map((item) => (
                            <StatCard
                                key={item.label}
                                {...item}
                                isLoading={isLoading}
                                isError={isError}
                            />
                        ))}
                    </div>
                </section>

                <section className="min-w-0">
                    <div className="mb-3 sm:mb-4">
                        <h2 className="text-sm font-semibold text-[#293d30] sm:text-base">
                            Daftar Turnamen
                        </h2>

                        <p className="mt-1 text-xs text-[#667366] sm:text-sm">
                            Kelola seluruh turnamen yang tersedia.
                        </p>
                    </div>

                    <div className="w-full min-w-0 overflow-x-auto">
                        <TurnamenTable
                            tournaments={tournaments}
                            isLoading={isLoading}
                            isError={isError}
                        />
                    </div>
                </section>

            </div>
        </AdminLayout>
    );
}