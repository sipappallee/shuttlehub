"use client";

import { useMemo, useState } from "react";
import SearchBar from "./SearchBar";
import Pagination from "./Pagination";
import type { TournamentRecord } from "@/lib/player-api";

type Props = {
    records: TournamentRecord[];
};

const PAGE_SIZE = 5;

export default function TournamentTable({ records }: Props) {
    const [search, setSearch] = useState("");
    const [year, setYear] = useState("All");
    const [page, setPage] = useState(1);

    const years = useMemo(() => {
        const unique = Array.from(
            new Set(records.map((r) => r.year))
        ).sort((a, b) => b - a);

        return ["All", ...unique.map(String)];
    }, [records]);

    const filtered = useMemo(() => {
        return records.filter((record) => {
            const matchesSearch = record.tournament
                .toLowerCase()
                .includes(search.toLowerCase());

            const matchesYear =
                year === "All" || record.year === Number(year);

            return matchesSearch && matchesYear;
        });
    }, [records, search, year]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const paginated = filtered.slice(
        (page - 1) * PAGE_SIZE,
        page * PAGE_SIZE
    );

    return (
        <section className="w-full min-w-0">
            <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-xl font-bold tracking-tight text-[#26352c]">
                        Riwayat Turnamen
                    </h2>
                    <p className="mt-1 text-sm text-[#829087]">
                        Daftar turnamen yang pernah diikuti pemain
                    </p>
                </div>

                <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                    <SearchBar
                        value={search}
                        onChange={(value) => {
                            setSearch(value);
                            setPage(1);
                        }}
                        placeholder="Cari turnamen..."
                        className="w-full sm:w-56"
                    />

                    <select
                        value={year}
                        onChange={(e) => {
                            setYear(e.target.value);
                            setPage(1);
                        }}
                        className="w-full rounded-lg border border-[#e2e9e3] bg-white px-4 py-2.5 text-sm text-[#344239] outline-none transition focus:border-[#789b7d] focus:ring-2 focus:ring-[#dcebdd] sm:w-32"
                    >
                        {years.map((y) => (
                            <option key={y} value={y}>
                                {y === "All" ? "Semua Tahun" : y}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#e5ebe6] bg-white shadow-sm">
                <div className="overflow-x-auto">
                    <div className="min-w-[650px]">
                        <div className="grid grid-cols-4 gap-4 border-b border-[#edf1ed] bg-[#f8faf8] px-5 py-4">
                            <span className="text-xs font-semibold uppercase tracking-wide text-[#829087]">
                                Turnamen
                            </span>
                            <span className="text-xs font-semibold uppercase tracking-wide text-[#829087]">
                                Tanggal
                            </span>
                            <span className="text-xs font-semibold uppercase tracking-wide text-[#829087]">
                                Hasil
                            </span>
                            <span className="text-xs font-semibold uppercase tracking-wide text-[#829087]">
                                Posisi Terakhir
                            </span>
                        </div>

                        <div className="divide-y divide-[#edf1ed]">
                            {paginated.length === 0 ? (
                                <div className="px-5 py-12 text-center">
                                    <p className="text-sm font-medium text-[#526157]">
                                        Turnamen tidak ditemukan
                                    </p>
                                    <p className="mt-1 text-xs text-[#9aa69d]">
                                        Coba gunakan kata kunci atau tahun lain.
                                    </p>
                                </div>
                            ) : (
                                paginated.map((record) => (
                                    <div
                                        key={record.id}
                                        className="grid grid-cols-4 items-center gap-4 px-5 py-4 transition hover:bg-[#fafcf9]"
                                    >
                                        <span className="truncate text-sm font-semibold text-[#344239]">
                                            {record.tournament}
                                        </span>

                                        <span className="text-sm text-[#7b897f]">
                                            {record.date}
                                        </span>

                                        <span>
                                            <span
                                                className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${record.result === "Menang"
                                                        ? "bg-[#e8f4e9] text-[#397044]"
                                                        : record.result === "Kalah"
                                                            ? "bg-[#fff0ee] text-[#b75c50]"
                                                            : "bg-[#f0f2f0] text-[#758078]"
                                                    }`}
                                            >
                                                {record.result}
                                            </span>
                                        </span>

                                        <span className="text-sm font-medium text-[#526157]">
                                            {record.lastPosition}
                                        </span>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {filtered.length > 0 && (
                    <div className="border-t border-[#edf1ed] bg-white px-4 py-3">
                        <Pagination
                            currentPage={page}
                            totalPages={totalPages}
                            onPageChange={setPage}
                        />
                    </div>
                )}
            </div>
        </section>
    );
}