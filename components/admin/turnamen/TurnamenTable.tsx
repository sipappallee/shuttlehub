"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, ArrowRight, Trash2 } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { TurnamenApi } from "@/lib/turnamen-api";
import TurnamenModal from "./TurnamenModal";

type Props = {
    tournaments: TurnamenApi[];
    isLoading: boolean;
    isError: boolean;
    isPreview?: boolean;
};

const statusOptions = [
    { label: "Semua Status", value: "semua" },
    { label: "Pendaftaran Dibuka", value: "pendaftaran" },
    { label: "Pendaftaran Ditutup", value: "pendaftaran_ditutup" },
    { label: "Akan Datang", value: "akan_datang" },
    { label: "Berlangsung", value: "berlangsung" },
    { label: "Selesai", value: "selesai" },
    { label: "Dibatalkan", value: "dibatalkan" },
];

const statusStyle: Record<string, string> = {
    pendaftaran: "bg-[#e6efe5] text-[#426448]",
    pendaftaran_ditutup: "bg-[#f3ebdd] text-[#92713b]",
    akan_datang: "border border-[#e1e6dc] bg-[#edf3ea] text-[#667366]",
    berlangsung: "bg-[#426448] text-white",
    selesai: "bg-[#e1e6dc] text-[#667366]",
    dibatalkan: "bg-[#fbeae8] text-[#b3392f]",
};

const statusLabel: Record<string, string> = {
    pendaftaran: "Pendaftaran Dibuka",
    pendaftaran_ditutup: "Pendaftaran Ditutup",
    akan_datang: "Akan Datang",
    berlangsung: "Berlangsung",
    selesai: "Selesai",
    dibatalkan: "Dibatalkan",
};

const inputClass =
    "rounded-lg border border-[#c9d6c6] bg-[#ffffff] text-sm text-[#293d30] outline-none transition " +
    "focus:border-[#426448] focus:ring-2 focus:ring-[#e6efe5]";

const btnBase =
    "inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition " +
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#426448]";

function formatDate(date?: string) {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

export default function TurnamenTable({
    tournaments,
    isLoading,
    isError,
    isPreview = false,
}: Props) {
    const [search, setSearch] = useState("");
    const [selectedStatus, setSelectedStatus] = useState("semua");
    const [selectedTournament, setSelectedTournament] = useState<TurnamenApi | null>(null);
    const queryClient = useQueryClient();

    const deleteMutation = useMutation({
        mutationFn: async (id: number) => {
            const token = localStorage.getItem("token_admin");

            if (!token) {
                throw new Error("Token login tidak ditemukan.");
            }

            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337"}/turnamen/${id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const result = await response.json().catch(() => null);

            if (!response.ok) {
                throw new Error(
                    result?.message || "Gagal menghapus turnamen."
                );
            }

            return result;
        },

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["turnamen"],
            });

            setSelectedTournament(null);
        },

        onError: (error: Error) => {
            alert(error.message);
        },
    });

    const filteredTournaments = tournaments.filter((item) => {
        const keyword = search.toLowerCase();

        const matchesSearch =
            item.nama.toLowerCase().includes(keyword) ||
            item.venue?.toLowerCase().includes(keyword) ||
            item.alamat?.toLowerCase().includes(keyword);

        const matchesStatus =
            selectedStatus === "semua" ||
            item.status === selectedStatus;

        return matchesSearch && matchesStatus;
    });

    const columnCount = isPreview ? 5 : 6;

    return (
        <>
            <div className="overflow-hidden rounded-xl border border-[#e1e6dc] bg-[#ffffff]">
                <div className="flex flex-col gap-4 border-b border-[#e1e6dc] p-5 md:flex-row md:items-center md:justify-between">
                    <div>
                        <h2 className="text-base font-semibold text-[#293d30]">
                            Daftar Turnamen
                        </h2>
                        <p className="mt-1 text-sm text-[#667366]">
                            Kelola seluruh turnamen badminton.
                        </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                        <div className="relative">
                            <Search
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#667366]"
                            />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari turnamen..."
                                className={`${inputClass} w-full py-2.5 pl-10 pr-4 sm:w-56`}
                            />
                        </div>

                        <select
                            value={selectedStatus}
                            onChange={(e) => setSelectedStatus(e.target.value)}
                            className={`${inputClass} min-w-[170px] px-3 py-2.5`}
                        >
                            {statusOptions.map((status) => (
                                <option key={status.value} value={status.value}>
                                    {status.label}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[850px] text-left text-sm">
                        <thead className="border-b border-[#e1e6dc] bg-[#edf3ea] text-xs font-medium text-[#667366]">
                            <tr>
                                <th className="px-5 py-3">Turnamen</th>
                                <th className="px-5 py-3">Periode</th>
                                <th className="px-5 py-3">Lokasi</th>
                                <th className="px-5 py-3">Kategori</th>
                                <th className="px-5 py-3">Status</th>

                                {!isPreview && (
                                    <th className="px-5 py-3 text-center">
                                        Aksi
                                    </th>
                                )}
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-[#e1e6dc]">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={columnCount} className="px-5 py-12 text-center text-[#667366]">
                                        Memuat turnamen...
                                    </td>
                                </tr>
                            ) : isError ? (
                                <tr>
                                    <td colSpan={columnCount} className="px-5 py-12 text-center text-[#667366]">
                                        Gagal mengambil data turnamen.
                                    </td>
                                </tr>
                            ) : filteredTournaments.length === 0 ? (
                                <tr>
                                    <td colSpan={columnCount} className="px-5 py-12 text-center text-[#667366]">
                                        Turnamen tidak ditemukan.
                                    </td>
                                </tr>
                            ) : (
                                filteredTournaments.map((item) => (
                                    <tr
                                        key={item.id}
                                        className="transition hover:bg-[#FAFBF9]"
                                    >
                                        <td className="whitespace-nowrap px-5 py-4">
                                            <p className="font-medium text-[#293d30]">
                                                {item.nama}
                                            </p>
                                            <p className="mt-1 text-xs text-[#667366]">
                                                ID: {item.id}
                                            </p>
                                        </td>

                                        <td className="whitespace-nowrap px-5 py-4 text-[#293d30]">
                                            <p>{formatDate(item.tanggal_mulai)}</p>
                                            <p className="mt-1 text-xs text-[#667366]">
                                                s/d {formatDate(item.tanggal_berakhir)}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            <p className="text-[#293d30]">
                                                {item.venue}
                                            </p>
                                            <p className="mt-1 max-w-[180px] truncate text-xs text-[#667366]">
                                                {item.alamat || "-"}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex max-w-[190px] flex-wrap gap-1.5">
                                                {[...new Set(
                                                    (item.kelas_turnamen ?? []).map(
                                                        (kelas) => kelas.kategori_usia
                                                    )
                                                )].map((usia) => (
                                                    <span
                                                        key={usia}
                                                        className="rounded-md border border-[#e1e6dc] bg-[#edf3ea] px-2 py-0.5 text-xs font-medium text-[#426448]"
                                                    >
                                                        {usia}
                                                    </span>
                                                ))}
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => setSelectedTournament(item)}
                                                className="mt-2 inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium text-[#426448] transition hover:text-[#526b53] hover:underline"
                                            >
                                                Lihat detail sektor
                                                <ArrowRight size={12} />
                                            </button>
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${statusStyle[item.status] ??
                                                    "bg-[#e1e6dc] text-[#667366]"
                                                    }`}
                                            >
                                                {statusLabel[item.status] ?? item.status}
                                            </span>
                                        </td>

                                        {!isPreview && (
                                            <td className="px-5 py-4">
                                                <div className="flex items-center justify-center gap-2">
                                                    <Link
                                                        href={`/admin/turnamen/${item.id}`}
                                                        className={`${btnBase} border border-[#c9d6c6] text-[#426448] hover:bg-[#edf3ea]`}
                                                    >
                                                        Detail
                                                    </Link>

                                                    <Link
                                                        href={`/admin/turnamen/${item.id}/edit`}
                                                        className={`${btnBase} bg-[#426448] text-white hover:bg-[#526b53]`}
                                                    >
                                                        Edit
                                                    </Link>

                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            const yakin = window.confirm(
                                                                `Apakah kamu yakin ingin menghapus turnamen "${item.nama}"?`
                                                            );

                                                            if (yakin) {
                                                                deleteMutation.mutate(item.id);
                                                            }
                                                        }}
                                                        disabled={deleteMutation.isPending}
                                                        className={`${btnBase} border border-[#b3392f]/30 text-[#b3392f] hover:bg-[#fbeae8] disabled:cursor-not-allowed disabled:opacity-50`}
                                                    >
                                                        <Trash2 size={14} />
                                                        Hapus
                                                    </button>
                                                </div>
                                            </td>
                                        )}
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {!isLoading && !isError && (
                    <div className="border-t border-[#e1e6dc] px-5 py-4 text-xs text-[#667366]">
                        Menampilkan {filteredTournaments.length} dari{" "}
                        {tournaments.length} turnamen
                    </div>
                )}
            </div>

            <TurnamenModal
                tournament={selectedTournament}
                onClose={() => setSelectedTournament(null)}
            />
        </>
    );
}