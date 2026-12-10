"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { RegistrationItem, deleteRegistration } from "@/lib/registration-api";
import { TurnamenApi } from "@/lib/turnamen-api";
import Pagination from "@/components/Pagination";

type Props = {
    registrations: RegistrationItem[];
    tournaments?: TurnamenApi[];
    selectedTournament?: string;
    onTournamentChange?: (value: string) => void;
    isLoading: boolean;
    isError: boolean;
    currentPage?: number;
    totalPages?: number;
    onPageChange?: (page: number) => void;
    isPreview?: boolean;
};

const statusStyles: Record<string, string> = {
    pending: "bg-[#f3ebdd] text-[#92713b]",
    confirmed: "bg-[#e6efe5] text-[#426448]",
    verified: "bg-[#e6efe5] text-[#426448]",
    rejected: "bg-[#fbeae8] text-[#b3392f]",
};

const statusLabels: Record<string, string> = {
    pending: "Menunggu",
    confirmed: "Dikonfirmasi",
    verified: "Terverifikasi",
    rejected: "Ditolak",
};

const inputClass =
    "w-full min-w-0 rounded-lg border border-[#c9d6c6] bg-white px-3 py-2.5 text-sm text-[#293d30] outline-none focus:border-[#426448] focus:ring-2 focus:ring-[#e6efe5]";

function StatusBadge({ status }: { status?: string }) {
    return (
        <span
            className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[status || ""] ||
                "bg-[#e1e6dc] text-[#667366]"
                }`}
        >
            {statusLabels[status || ""] || "Belum Ada"}
        </span>
    );
}

export default function PendaftaranTable({
    registrations,
    tournaments = [],
    selectedTournament = "semua",
    onTournamentChange,
    isLoading,
    isError,
    currentPage = 1,
    totalPages = 1,
    onPageChange,
    isPreview = false,
}: Props) {
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("semua");

    const filteredRegistrations = useMemo(() => {
        const keyword = search.toLowerCase().trim();

        return registrations.filter((item) => {
            const matchSearch =
                item.kode_pendaftaran.toLowerCase().includes(keyword) ||
                item.peserta_pendaftaran.some((peserta) =>
                    peserta.nama_lengkap.toLowerCase().includes(keyword)
                );

            const matchStatus =
                statusFilter === "semua" ||
                item.status_pendaftaran === statusFilter;

            return matchSearch && matchStatus;
        });
    }, [registrations, search, statusFilter]);

    const getNamaTurnamen = (item: RegistrationItem) =>
        item.turnamen_nama ||
        tournaments.find(
            (turnamen) => turnamen.id === (item as any).turnamen_id
        )?.nama ||
        "-";

    const formatTanggal = (tanggal: string) =>
        new Date(tanggal).toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });

    const headings = [
        "No",
        "Kode Pendaftaran",
        "Peserta",
        "Kategori",
        "Tanggal Daftar",
        "Nama Turnamen",
        "Pembayaran",
        "Pendaftaran",
        ...(!isPreview ? ["Aksi"] : []),
    ];

    const handleDelete = async (id: number) => {
        const confirmed = window.confirm(
            "Yakin ingin menghapus pendaftaran ini?"
        );

        if (!confirmed) return;

        try {
            await deleteRegistration(id);
            alert("Pendaftaran berhasil dihapus.");
            window.location.reload();
        } catch (error) {
            alert(
                error instanceof Error
                    ? error.message
                    : "Gagal menghapus pendaftaran."
            );
        }
    };

    return (
        <div className="w-full min-w-0 overflow-hidden rounded-xl border border-[#e1e6dc] bg-white">
            {!isPreview && (
                <div className="flex flex-col gap-3 border-b border-[#e1e6dc] p-3.5 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
                    <div className="relative w-full min-w-0 lg:max-w-sm">
                        <Search
                            size={16}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#667366]"
                        />

                        <input
                            type="text"
                            placeholder="Cari kode atau nama peserta..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className={`${inputClass} pl-10`}
                        />
                    </div>

                    <div className="grid w-full min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:w-auto lg:min-w-[420px]">
                        <select
                            value={selectedTournament}
                            onChange={(e) =>
                                onTournamentChange?.(e.target.value)
                            }
                            className={inputClass}
                        >
                            <option value="semua">
                                Semua Turnamen
                            </option>

                            {tournaments.map((item) => (
                                <option
                                    key={item.id}
                                    value={String(item.id)}
                                >
                                    {item.nama}
                                </option>
                            ))}
                        </select>

                        <select
                            value={statusFilter}
                            onChange={(e) =>
                                setStatusFilter(e.target.value)
                            }
                            className={inputClass}
                        >
                            <option value="semua">
                                Semua Status
                            </option>
                            <option value="pending">
                                Menunggu
                            </option>
                            <option value="confirmed">
                                Dikonfirmasi
                            </option>
                            <option value="rejected">
                                Ditolak
                            </option>
                        </select>
                    </div>
                </div>
            )}

            <div className="w-full min-w-0 overflow-x-auto">
                <table className="w-full min-w-[1000px] text-left text-sm">
                    <thead className="bg-[#edf3ea] text-xs text-[#667366]">
                        <tr>
                            {headings.map((heading) => (
                                <th
                                    key={heading}
                                    className="whitespace-nowrap px-4 py-3 sm:px-5"
                                >
                                    {heading}
                                </th>
                            ))}
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-[#e1e6dc]">
                        {isLoading ||
                            isError ||
                            filteredRegistrations.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={headings.length}
                                    className="px-5 py-10 text-center text-sm text-[#667366] sm:py-12"
                                >
                                    {isLoading
                                        ? "Memuat data pendaftaran..."
                                        : isError
                                            ? "Gagal mengambil data pendaftaran."
                                            : "Data pendaftaran tidak ditemukan."}
                                </td>
                            </tr>
                        ) : (
                            filteredRegistrations.map((item, index) => (
                                <tr
                                    key={item.id}
                                    className="hover:bg-[#FAFBF9]"
                                >
                                    <td className="whitespace-nowrap px-4 py-4 sm:px-5">
                                        {(currentPage - 1) * 10 + index + 1}
                                    </td>

                                    <td className="whitespace-nowrap px-4 py-4 font-medium text-[#426448] sm:px-5">
                                        {item.kode_pendaftaran}
                                    </td>

                                    <td className="max-w-[220px] px-4 py-4 sm:px-5">
                                        <p className="font-medium text-[#293d30]">
                                            {item.peserta_pendaftaran
                                                .map((p) => p.nama_lengkap)
                                                .join(" & ")}
                                        </p>

                                        <p className="mt-1 text-xs text-[#667366]">
                                            {item.peserta_pendaftaran.length} peserta
                                        </p>
                                    </td>

                                    <td className="px-4 py-4 sm:px-5">
                                        <p className="whitespace-nowrap">
                                            {item.kelas_turnamen_id?.sektor}
                                        </p>

                                        <p className="mt-1 whitespace-nowrap text-xs text-[#667366]">
                                            {item.kelas_turnamen_id?.kategori_usia}
                                        </p>
                                    </td>

                                    <td className="whitespace-nowrap px-4 py-4 sm:px-5">
                                        {formatTanggal(item.tanggal_daftar)}
                                    </td>

                                    <td
                                        className="max-w-[160px] truncate px-4 py-4 sm:px-5"
                                        title={getNamaTurnamen(item)}
                                    >
                                        {getNamaTurnamen(item)}
                                    </td>

                                    <td className="px-4 py-4 sm:px-5">
                                        <StatusBadge
                                            status={
                                                item.pembayaran?.[0]
                                                    ?.status_pembayaran
                                            }
                                        />
                                    </td>

                                    <td className="px-4 py-4 sm:px-5">
                                        <StatusBadge
                                            status={item.status_pendaftaran}
                                        />
                                    </td>

                                    {!isPreview && (
                                        <td className="px-4 py-4 sm:px-5">
                                            <div className="flex items-center gap-2">
                                                <Link
                                                    href={`/admin/pendaftaran/${item.id}`}
                                                    className="rounded-lg border border-[#c9d6c6] px-3 py-1.5 text-xs text-[#426448] hover:bg-[#edf3ea]"
                                                >
                                                    Detail
                                                </Link>

                                                <Link
                                                    href={`/admin/pendaftaran/${item.id}/edit`}
                                                    className="rounded-lg bg-[#426448] px-3 py-1.5 text-xs text-white hover:bg-[#526b53]"
                                                >
                                                    Edit
                                                </Link>

                                                {item.status_pendaftaran ===
                                                    "rejected" &&
                                                    item.pembayaran?.some(
                                                        (p) =>
                                                            p.status_pembayaran ===
                                                            "rejected"
                                                    ) && (
                                                        <button
                                                            onClick={() =>
                                                                handleDelete(
                                                                    item.id
                                                                )
                                                            }
                                                            className="rounded-lg bg-[#b3392f] px-3 py-1.5 text-xs text-white hover:bg-[#962e26]"
                                                        >
                                                            Hapus
                                                        </button>
                                                    )}
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {!isPreview && (
                <div className="flex flex-col items-center gap-3 border-t border-[#e1e6dc] px-3.5 py-4 sm:px-5">
                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={(page) =>
                            onPageChange?.(page)
                        }
                    />
                </div>
            )}
        </div>
    );
}