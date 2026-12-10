"use client";

import Link from "next/link";
import { useState } from "react";
import { Search, CalendarDays, MapPin } from "lucide-react";
import Pagination from "@/components/Pagination";

export type PenugasanWasit = {
    id?: number;
    nama: string;
    peran: "wasit_utama" | "service_judge" | "hakim_garis";
};

export type Match = {
    id: number;
    turnamen: string;
    matchKe: number;
    sektor: string;
    babak: string;
    pemain1: string;
    pemain2: string;
    penugasan_wasit: PenugasanWasit[];
    court: string;
    tanggal: string;
    waktu: string;
    status:
    | "Terjadwal"
    | "Berlangsung"
    | "Selesai"
    | "Ditunda"
    | "Dibatalkan";
    status_publikasi: "draft" | "published";
};

type Props = {
    matches: Match[];
    search: string;
    onSearchChange: (value: string) => void;
    filterStatus: string;
    onFilterStatusChange: (value: string) => void;
    loading: boolean;
    onPublish: (id: number) => void;
    publishingId?: number | null;
};

const statusStyle: Record<Match["status"], string> = {
    Terjadwal: "bg-blue-50 text-blue-700",
    Berlangsung: "bg-amber-50 text-amber-700",
    Selesai: "bg-[#e6efe5] text-[#426448]",
    Ditunda: "bg-orange-50 text-orange-700",
    Dibatalkan: "bg-red-50 text-red-700",
};

const peranLabel: Record<PenugasanWasit["peran"], string> = {
    wasit_utama: "Wasit Utama",
    service_judge: "Service Judge",
    hakim_garis: "Hakim Garis",
};

const daftarStatus = [
    "Semua Status",
    "Terjadwal",
    "Berlangsung",
    "Selesai",
    "Ditunda",
    "Dibatalkan",
];

const PAGE_SIZE = 8;

const getJadwal = (value: string) => {
    return value && value !== "-" && value !== "Belum ditentukan"
        ? value
        : "";
};

export default function PertandinganTable({
    matches,
    search,
    onSearchChange,
    filterStatus,
    onFilterStatusChange,
    loading,
    onPublish,
    publishingId,
}: Props) {
    const [filterTurnamen, setFilterTurnamen] = useState("Semua Turnamen");
    const [currentPage, setCurrentPage] = useState(1);

    const daftarTurnamen = Array.from(
        new Set(matches.map((match) => match.turnamen).filter(Boolean))
    );

    const filteredMatches = matches.filter(
        (match) =>
            (filterTurnamen === "Semua Turnamen" ||
                match.turnamen === filterTurnamen) &&
            (search.trim() === "" ||
                [
                    match.turnamen,
                    match.sektor,
                    match.pemain1,
                    match.pemain2,
                    match.babak,
                ]
                    .join(" ")
                    .toLowerCase()
                    .includes(search.toLowerCase())) &&
            (filterStatus === "Semua Status" ||
                match.status === filterStatus)
    );

    const totalPages = Math.ceil(filteredMatches.length / PAGE_SIZE);

    const paginatedMatches = filteredMatches.slice(
        (currentPage - 1) * PAGE_SIZE,
        currentPage * PAGE_SIZE
    );

    const handleSearchChange = (value: string) => {
        onSearchChange(value);
        setCurrentPage(1);
    };

    const handleTurnamenChange = (value: string) => {
        setFilterTurnamen(value);
        setCurrentPage(1);
    };

    const handleStatusChange = (value: string) => {
        onFilterStatusChange(value);
        setCurrentPage(1);
    };

    return (
        <div className="w-full min-w-0 overflow-hidden rounded-xl border border-[#e1e6dc] bg-white">
            <div className="flex flex-col justify-between gap-4 border-b border-[#e1e6dc] p-4 sm:p-5 lg:flex-row lg:items-center">
                <div className="min-w-0">
                    <h2 className="text-base font-semibold text-[#293d30]">
                        Daftar Pertandingan
                    </h2>
                    <p className="mt-1 text-xs text-[#667366] sm:text-sm">
                        Kelola jadwal, lapangan, dan penugasan wasit.
                    </p>
                </div>

                <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:flex lg:flex-nowrap lg:items-center">
                    <div className="relative min-w-0 lg:w-56 lg:shrink-0">
                        <Search
                            size={17}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#849084]"
                        />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => handleSearchChange(e.target.value)}
                            placeholder="Cari pertandingan..."
                            className="w-full rounded-lg border border-[#e1e6dc] py-2.5 pl-9 pr-3 text-sm text-[#293d30] outline-none transition placeholder:text-[#a0a99f] focus:border-[#6C9B73]"
                        />
                    </div>

                    <select
                        value={filterTurnamen}
                        onChange={(e) => handleTurnamenChange(e.target.value)}
                        className="w-full min-w-0 rounded-lg border border-[#e1e6dc] bg-white px-3 py-2.5 text-sm text-[#667366] outline-none focus:border-[#6C9B73] lg:w-44 lg:shrink-0"
                    >
                        <option value="Semua Turnamen">Semua Turnamen</option>
                        {daftarTurnamen.map((turnamen) => (
                            <option key={turnamen} value={turnamen}>
                                {turnamen}
                            </option>
                        ))}
                    </select>

                    <select
                        value={filterStatus}
                        onChange={(e) => handleStatusChange(e.target.value)}
                        className="w-full min-w-0 rounded-lg border border-[#e1e6dc] bg-white px-3 py-2.5 text-sm text-[#667366] outline-none focus:border-[#6C9B73] lg:w-40 lg:shrink-0"
                    >
                        {daftarStatus.map((status) => (
                            <option key={status} value={status}>
                                {status}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="w-full overflow-x-auto">
                <table className="w-full min-w-[1250px] text-left text-sm">
                    <thead className="bg-[#edf3ea] text-xs text-[#667366]">
                        <tr>
                            {[
                                "Match",
                                "Turnamen / Sektor",
                                "Pemain Bertanding",
                                "Penugasan Wasit",
                                "Jadwal / Lapangan",
                                "Status",
                                "Aksi",
                            ].map((judul) => (
                                <th
                                    key={judul}
                                    className="whitespace-nowrap px-5 py-4 font-semibold"
                                >
                                    {judul}
                                </th>
                            ))}
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-[#e1e6dc]">
                        {loading ? (
                            <tr>
                                <td
                                    colSpan={7}
                                    className="px-5 py-12 text-center text-[#849084]"
                                >
                                    Mengambil data pertandingan...
                                </td>
                            </tr>
                        ) : paginatedMatches.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={7}
                                    className="px-5 py-12 text-center text-[#849084]"
                                >
                                    Pertandingan tidak ditemukan.
                                </td>
                            </tr>
                        ) : (
                            paginatedMatches.map((match) => (
                                <tr
                                    key={match.id}
                                    className="transition hover:bg-[#FAFBF9]"
                                >
                                    <td className="px-5 py-4">
                                        <p className="font-semibold text-[#293d30]">
                                            Match{" "}
                                            {String(match.matchKe).padStart(2, "0")}
                                        </p>
                                        <p className="mt-1 text-xs text-[#849084]">
                                            {match.babak}
                                        </p>
                                    </td>

                                    <td className="max-w-[240px] px-5 py-4">
                                        <p className="break-words font-medium text-[#293d30]">
                                            {match.turnamen}
                                        </p>
                                        <p className="mt-1 text-xs text-[#667366]">
                                            {match.sektor}
                                        </p>
                                    </td>

                                    <td className="max-w-[220px] px-5 py-4">
                                        <p className="break-words font-medium text-[#293d30]">
                                            {match.pemain1}
                                        </p>
                                        <p className="my-1 text-[11px] font-medium text-[#a0a99f]">
                                            VS
                                        </p>
                                        <p className="break-words font-medium text-[#293d30]">
                                            {match.pemain2}
                                        </p>
                                    </td>

                                    <td className="px-5 py-4">
                                        {match.penugasan_wasit.length > 0 ? (
                                            <div className="space-y-2">
                                                {match.penugasan_wasit.map(
                                                    (wasit, index) => (
                                                        <div key={wasit.id ?? index}>
                                                            <p className="font-medium text-[#293d30]">
                                                                {wasit.nama}
                                                            </p>
                                                            <p className="text-xs text-[#849084]">
                                                                {peranLabel[wasit.peran]}
                                                            </p>
                                                        </div>
                                                    )
                                                )}
                                            </div>
                                        ) : (
                                            <span className="text-xs text-[#a0a99f]">
                                                Belum ditentukan
                                            </span>
                                        )}
                                    </td>

                                    <td className="px-5 py-4">
                                        <div className="space-y-2">
                                            <p className="flex items-center gap-2 text-[#526453]">
                                                <CalendarDays
                                                    size={14}
                                                    className="shrink-0 text-[#849084]"
                                                />
                                                {getJadwal(match.tanggal) ||
                                                    "Belum ditentukan"}
                                            </p>

                                            <p className="flex items-center gap-2 text-xs text-[#667366]">
                                                <MapPin
                                                    size={14}
                                                    className="shrink-0 text-[#849084]"
                                                />
                                                {[
                                                    getJadwal(match.court),
                                                    getJadwal(match.waktu),
                                                ]
                                                    .filter(Boolean)
                                                    .join(" - ") || "Belum ditentukan"}
                                            </p>
                                        </div>
                                    </td>

                                    <td className="px-5 py-4">
                                        <span
                                            className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium ${statusStyle[match.status]}`}
                                        >
                                            {match.status}
                                        </span>
                                    </td>

                                    <td className="px-5 py-4">
                                        <div className="flex items-center justify-center gap-2">
                                            <Link
                                                href={`/admin/pertandingan/${match.id}`}
                                                className="rounded-lg border border-[#e1e6dc] px-3 py-2 text-xs font-semibold text-[#293d30] transition hover:border-[#6C9B73] hover:bg-[#edf3ea]"
                                            >
                                                Detail
                                            </Link>

                                            <Link
                                                href={`/admin/pertandingan/${match.id}/edit`}
                                                className="rounded-lg bg-[#344f3a] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#293d30]"
                                            >
                                                Atur
                                            </Link>

                                            {match.status_publikasi === "draft" ? (
                                                <button
                                                    type="button"
                                                    onClick={() => onPublish(match.id)}
                                                    disabled={publishingId === match.id}
                                                    className="whitespace-nowrap rounded-lg bg-[#6C9B73] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#56865D] disabled:cursor-not-allowed disabled:opacity-50"
                                                >
                                                    {publishingId === match.id
                                                        ? "Memproses..."
                                                        : "Publikasikan"}
                                                </button>
                                            ) : (
                                                <span className="whitespace-nowrap rounded-lg bg-[#e6efe5] px-3 py-2 text-xs font-semibold text-[#426448]">
                                                    Dipublikasikan
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <div className="flex justify-center border-t border-[#e1e6dc] px-4 py-4">
                <Pagination
                    currentPage={currentPage}
                    totalPages={Math.max(1, totalPages)}
                    onPageChange={setCurrentPage}
                />
            </div>
        </div>
    );
}