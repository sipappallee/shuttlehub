"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { getTournaments } from "@/lib/turnamen-api";
import TournamentFilters from "./TournamentFilters";
import TournamentCard from "./TournamentCard";
import Pagination from "./Pagination";

const PAGE_SIZE = 5;

export default function TournamentExplorer() {
    const [search, setSearch] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [status, setStatus] = useState("All");
    const [ageCategory, setAgeCategory] = useState("All");
    const [page, setPage] = useState(1);

    const {
        data: tournaments = [],
        isLoading,
        isError,
    } = useQuery({
        queryKey: ["tournaments"],
        queryFn: getTournaments,
    });

    const filteredTournaments = tournaments.filter((tournament) => {
        const keyword = search.toLowerCase().trim();

        const matchesSearch =
            tournament.nama.toLowerCase().includes(keyword) ||
            (tournament.alamat || "").toLowerCase().includes(keyword) ||
            tournament.venue.toLowerCase().includes(keyword);

        const matchesStartDate =
            !startDate || tournament.tanggal_berakhir >= startDate;

        const matchesEndDate =
            !endDate || tournament.tanggal_mulai <= endDate;

        const matchesStatus =
            status === "All" || tournament.status === status;

        const matchesAgeCategory =
            ageCategory === "All" ||
            tournament.kelas_turnamen.some(
                (kelas) => kelas.kategori_usia === ageCategory
            );

        return (
            matchesSearch &&
            matchesStartDate &&
            matchesEndDate &&
            matchesStatus &&
            matchesAgeCategory
        );
    });

    const totalPages = Math.ceil(
        filteredTournaments.length / PAGE_SIZE
    );

    const currentPage = Math.min(page, Math.max(totalPages, 1));

    const startIndex = (currentPage - 1) * PAGE_SIZE;

    const currentTournaments = filteredTournaments.slice(
        startIndex,
        startIndex + PAGE_SIZE
    );

    function resetPage() {
        setPage(1);
    }

    useEffect(() => {
        if (page !== currentPage) {
            setPage(currentPage);
        }
    }, [page, currentPage]);

    if (isLoading) {
        return (
            <section className="bg-[#EAF0E8] px-4 py-16">
                <p className="text-center text-sm text-gray-500">
                    Memuat Data Turnamen...
                </p>
            </section>
        );
    }

    return (
        <section className="bg-[#EAF0E8] px-4 pb-12 pt-8 sm:px-6 md:px-8">
            <div className="mx-auto w-full max-w-6xl">
                <div className="relative z-10 -mt-12 rounded-lg border border-[#D1DDCF] bg-white p-4 sm:p-5">
                    <TournamentFilters
                        search={search}
                        startDate={startDate}
                        endDate={endDate}
                        status={status}
                        ageCategory={ageCategory}
                        onSearchChange={(value) => {
                            setSearch(value);
                            resetPage();
                        }}
                        onStartDateChange={(value) => {
                            setStartDate(value);
                            resetPage();
                        }}
                        onEndDateChange={(value) => {
                            setEndDate(value);
                            resetPage();
                        }}
                        onStatusChange={(value) => {
                            setStatus(value);
                            resetPage();
                        }}
                        onAgeCategoryChange={(value) => {
                            setAgeCategory(value);
                            resetPage();
                        }}
                    />
                </div>

                <div className="mt-8">
                    {isError ? (
                        <div className="border border-[#D1DDCF] bg-white px-4 py-14 text-center">
                            <p className="text-sm font-medium text-[#344035]">
                                Turnamen belum dapat ditampilkan.
                            </p>
                            <p className="mt-1 text-sm text-gray-500">
                                Maaf, terjadi kendala saat mengambil data. Silakan coba beberapa saat lagi.
                            </p>
                        </div>
                    ) : currentTournaments.length === 0 ? (
                        <div className="border border-[#D1DDCF] bg-white px-4 py-14 text-center">
                            <p className="text-sm text-gray-500">
                                Turnamen tidak ditemukan.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {currentTournaments.map((tournament) => (
                                <TournamentCard
                                    key={tournament.id}
                                    tournament={tournament}
                                />
                            ))}
                        </div>
                    )}

                    {!isError && totalPages > 0 && (
                        <div className="mt-8 flex justify-center">
                            <Pagination
                                currentPage={currentPage}
                                totalPages={totalPages}
                                onPageChange={setPage}
                            />
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}