"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { ClipboardList, Clock3, CheckCircle2, XCircle } from "lucide-react";
import { getTournaments, TurnamenApi } from "@/lib/turnamen-api";
import { RegistrationItem, getRegistrations } from "@/lib/registration-api";
import AdminLayout from "@/components/admin/AdminLayout";
import PendaftaranTable from "@/components/admin/pendaftaran/PendaftaranTable";

const PAGE_SIZE = 10;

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
        <div className="flex min-w-0 flex-col justify-between gap-2 sm:flex-row sm:items-center sm:gap-3">
            <div className="min-w-0">
                <h2 className="text-sm font-semibold text-[#293d30] sm:text-base">
                    {title}
                </h2>

                {description && (
                    <p className="mt-1 text-xs leading-relaxed text-[#667366] sm:text-sm">
                        {description}
                    </p>
                )}
            </div>

            {action && (
                <div className="shrink-0">
                    {action}
                </div>
            )}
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

            <p className="mt-3 break-words text-2xl font-semibold tracking-tight text-[#293d30] sm:mt-4 sm:text-3xl">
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

export default function RegistrationsPage() {
    const [tournaments, setTournaments] = useState<TurnamenApi[]>([]);
    const [selectedTournament, setSelectedTournament] = useState("semua");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [registrations, setRegistrations] = useState<RegistrationItem[]>([]);
    const [registrationLoading, setRegistrationLoading] = useState(false);
    const [registrationError, setRegistrationError] = useState("");

    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const [statistics, setStatistics] = useState({
        total: 0,
        pending: 0,
        confirmed: 0,
        rejected: 0,
    });

    const [statsError, setStatsError] = useState(false);

    useEffect(() => {
        async function loadTournaments() {
            try {
                setTournaments(await getTournaments());
            } catch {
                setError("Turnamen belum dapat ditampilkan.");
            } finally {
                setLoading(false);
            }
        }

        loadTournaments();
    }, []);

    async function getAllRegistrations(
        tournamentId: number,
        token: string
    ) {
        const firstPage = await getRegistrations(
            tournamentId,
            1,
            PAGE_SIZE,
            token
        );

        const allData = [...firstPage.data];

        for (
            let page = 2;
            page <= firstPage.meta.totalPages;
            page++
        ) {
            const result = await getRegistrations(
                tournamentId,
                page,
                PAGE_SIZE,
                token
            );

            allData.push(...result.data);
        }

        return allData;
    }

    useEffect(() => {
        let active = true;

        async function loadRegistrations() {
            if (tournaments.length === 0) {
                setRegistrations([]);
                setTotalPages(1);

                setStatistics({
                    total: 0,
                    pending: 0,
                    confirmed: 0,
                    rejected: 0,
                });

                return;
            }

            try {
                setRegistrationLoading(true);
                setRegistrationError("");
                setStatsError(false);

                const token = localStorage.getItem("token_admin");

                if (!token) {
                    throw new Error("Sesi login telah berakhir.");
                }

                const selectedTournaments =
                    selectedTournament === "semua"
                        ? tournaments
                        : tournaments.filter(
                              (item) =>
                                  item.id === Number(selectedTournament)
                          );

                const results = await Promise.all(
                    selectedTournaments.map(async (tournament) => {
                        const data = await getAllRegistrations(
                            tournament.id,
                            token
                        );

                        return data.map((item) => ({
                            ...item,
                            turnamen_nama: tournament.nama,
                        }));
                    })
                );

                if (!active) return;

                const allRegistrations = results
                    .flat()
                    .sort(
                        (a, b) =>
                            new Date(b.tanggal_daftar).getTime() -
                            new Date(a.tanggal_daftar).getTime()
                    );

                setStatistics({
                    total: allRegistrations.length,

                    pending: allRegistrations.filter(
                        (item) =>
                            item.status_pendaftaran === "pending"
                    ).length,

                    confirmed: allRegistrations.filter(
                        (item) =>
                            item.status_pendaftaran === "confirmed"
                    ).length,

                    rejected: allRegistrations.filter(
                        (item) =>
                            item.status_pendaftaran === "rejected"
                    ).length,
                });

                const calculatedTotalPages = Math.max(
                    1,
                    Math.ceil(allRegistrations.length / PAGE_SIZE)
                );

                setTotalPages(calculatedTotalPages);

                setRegistrations(
                    allRegistrations.slice(
                        (currentPage - 1) * PAGE_SIZE,
                        currentPage * PAGE_SIZE
                    )
                );
            } catch {
                if (!active) return;

                setRegistrationError(
                    "Data pendaftaran belum dapat ditampilkan."
                );

                setStatsError(true);
                setRegistrations([]);
                setTotalPages(1);

                setStatistics({
                    total: 0,
                    pending: 0,
                    confirmed: 0,
                    rejected: 0,
                });
            } finally {
                if (active) {
                    setRegistrationLoading(false);
                }
            }
        }

        loadRegistrations();

        return () => {
            active = false;
        };
    }, [selectedTournament, currentPage, tournaments]);

    const statCards = [
        {
            label: "Total Pendaftaran",
            value: statistics.total,
            description: "Seluruh pendaftar",
            icon: ClipboardList,
            iconColor: "bg-[#E9EEE8] text-[#426448]",
        },
        {
            label: "Menunggu",
            value: statistics.pending,
            description: "Perlu diperiksa",
            icon: Clock3,
            iconColor: "bg-[#F3EBDD] text-[#92713B]",
        },
        {
            label: "Dikonfirmasi",
            value: statistics.confirmed,
            description: "Pendaftaran diterima",
            icon: CheckCircle2,
            iconColor: "bg-[#E6EFE5] text-[#426B4A]",
        },
        {
            label: "Ditolak",
            value: statistics.rejected,
            description: "Pendaftaran ditolak",
            icon: XCircle,
            iconColor: "bg-[#F1EDE8] text-[#98735F]",
        },
    ];

    return (
        <AdminLayout title="Kelola Pendaftaran">
            <div className="mx-auto w-full max-w-7xl space-y-6 pb-8 sm:space-y-8 sm:pb-10">
                <header className="min-w-0">
                    <h1 className="text-xl font-semibold tracking-tight text-[#293d30] sm:text-2xl">
                        Kelola Pendaftaran
                    </h1>

                    <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#667366] sm:text-sm">
                        Pantau dan kelola pendaftaran peserta turnamen badminton.
                    </p>
                </header>

                <section className="min-w-0 space-y-3 sm:space-y-4">
                    <SectionHeader
                        title="Ringkasan Pendaftaran"
                        description="Gambaran status seluruh pendaftaran."
                    />

                    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                        {statCards.map((item) => (
                            <StatCard
                                key={item.label}
                                {...item}
                                isLoading={registrationLoading}
                                isError={statsError}
                            />
                        ))}
                    </div>
                </section>

                <section className="min-w-0 space-y-3 sm:space-y-4">
                    <SectionHeader
                        title="Data Pendaftaran"
                        description="Daftar peserta yang mendaftar pada turnamen."
                    />

                    <PendaftaranTable
                        registrations={registrations}
                        tournaments={tournaments}
                        selectedTournament={selectedTournament}
                        onTournamentChange={(value) => {
                            setSelectedTournament(value);
                            setCurrentPage(1);
                        }}
                        isLoading={registrationLoading || loading}
                        isError={!!registrationError || !!error}
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={setCurrentPage}
                    />
                </section>
            </div>
        </AdminLayout>
    );
}