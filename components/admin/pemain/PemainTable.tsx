"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import Pagination from "@/components/Pagination";

export type Player = {
    id: number;
    nama: string;
    namaPasangan?: string;
    nik: string;
    nikPasangan?: string;
    sektor: string;
    ranking: number;
    poin: number;
    foto: string;
    fotoPasangan?: string;
};

type Props = {
    players: Player[];
    isLoading: boolean;
};

const sektorOptions = [
    "Tunggal Putra",
    "Tunggal Putri",
    "Ganda Putra",
    "Ganda Putri",
    "Ganda Campuran",
];

const inputClass =
    "rounded-lg border border-[#c9d6c6] bg-white text-sm text-[#293d30] outline-none transition focus:border-[#426448] focus:ring-2 focus:ring-[#e6efe5]";

const btnBase =
    "inline-flex items-center justify-center rounded-lg border border-[#c9d6c6] px-3 py-1.5 text-xs font-medium text-[#426448] transition hover:bg-[#edf3ea]";

const formatPoin = (poin: number) =>
    new Intl.NumberFormat("id-ID").format(poin);

export default function PemainTable({ players, isLoading }: Props) {
    const [search, setSearch] = useState("");
    const [sektor, setSektor] = useState("semua");
    const [currentPage, setCurrentPage] = useState(1);

    const pageSize = 8;

    const filteredPlayers = useMemo(() => {
        const keyword = search.toLowerCase().trim();

        const rankedPlayers = players.map((player) => {
            const sameSector = players
                .filter((item) => item.sektor === player.sektor)
                .sort((a, b) => b.poin - a.poin);

            const ranking =
                sameSector.findIndex((item) => item.poin === player.poin) + 1;

            return { ...player, ranking };
        });

        return rankedPlayers
            .filter((player) => {
                const matchSearch = [
                    player.nama,
                    player.nik,
                    player.namaPasangan || "",
                    player.nikPasangan || "",
                ].some((value) => value.toLowerCase().includes(keyword));

                return (
                    matchSearch &&
                    (sektor === "semua" || player.sektor === sektor)
                );
            })
            .sort((a, b) => {
                if (a.sektor !== b.sektor) {
                    return a.sektor.localeCompare(b.sektor);
                }

                return a.ranking - b.ranking;
            });
    }, [players, search, sektor]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredPlayers.length / pageSize)
    );

    const displayedPlayers = filteredPlayers.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    return (
        <div className="w-full min-w-0 overflow-hidden rounded-xl border border-[#e1e6dc] bg-white">
            <div className="flex flex-col gap-3 border-b border-[#e1e6dc] p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <div className="relative w-full min-w-0 sm:max-w-sm">
                    <Search
                        size={16}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-[#667366]"
                    />

                    <input
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setCurrentPage(1);
                        }}
                        placeholder="Cari nama atau NIK..."
                        className={`${inputClass} w-full py-2.5 pl-10 pr-4 text-xs sm:text-sm`}
                    />
                </div>

                <select
                    value={sektor}
                    onChange={(e) => {
                        setSektor(e.target.value);
                        setCurrentPage(1);
                    }}
                    className={`${inputClass} w-full px-3 py-2.5 text-xs sm:w-auto sm:text-sm`}
                >
                    <option value="semua">Semua Sektor</option>
                    {sektorOptions.map((item) => (
                        <option key={item} value={item}>
                            {item}
                        </option>
                    ))}
                </select>
            </div>

            <div className="w-full overflow-x-auto">
                <table className="w-full min-w-[850px] text-left text-sm">
                    <thead className="border-y border-[#e1e6dc] bg-[#edf3ea] text-xs font-medium text-[#667366]">
                        <tr>
                            {[
                                "No",
                                "Player",
                                "NIK",
                                "Sektor",
                                "Ranking",
                                "Poin",
                                "Aksi",
                            ].map((heading) => (
                                <th
                                    key={heading}
                                    className={`whitespace-nowrap px-4 py-3 sm:px-5 ${heading === "Aksi" ? "text-center" : ""
                                        }`}
                                >
                                    {heading}
                                </th>
                            ))}
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-[#e1e6dc]">
                        {isLoading || displayedPlayers.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={7}
                                    className="px-4 py-10 text-center text-xs text-[#667366] sm:px-5 sm:py-12 sm:text-sm"
                                >
                                    {isLoading
                                        ? "Memuat data pemain..."
                                        : "Player tidak ditemukan."}
                                </td>
                            </tr>
                        ) : (
                            displayedPlayers.map((player, index) => (
                                <tr
                                    key={player.id}
                                    className="transition hover:bg-[#FAFBF9]"
                                >
                                    <td className="whitespace-nowrap px-4 py-4 text-xs text-[#667366] sm:px-5 sm:text-sm">
                                        {(currentPage - 1) * pageSize + index + 1}
                                    </td>

                                    <td className="px-4 py-4 sm:px-5">
                                        <div className="flex flex-col gap-3">
                                            {[
                                                {
                                                    nama: player.nama,
                                                    foto: player.foto,
                                                },
                                                ...(player.namaPasangan
                                                    ? [
                                                        {
                                                            nama: player.namaPasangan,
                                                            foto:
                                                                player.fotoPasangan ||
                                                                "/foto/player.jpg",
                                                        },
                                                    ]
                                                    : []),
                                            ].map((item, i) => (
                                                <div
                                                    key={i}
                                                    className="flex items-center gap-3"
                                                >
                                                    <img
                                                        src={item.foto}
                                                        alt={item.nama}
                                                        onError={(e) => {
                                                            e.currentTarget.src =
                                                                "/foto/player.jpg";
                                                        }}
                                                        className="h-8 w-8 shrink-0 rounded-full object-cover sm:h-9 sm:w-9"
                                                    />
                                                    <span className="font-medium text-[#293d30]">
                                                        {item.nama}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </td>

                                    <td className="px-4 py-4 text-xs text-[#293d30] sm:px-5 sm:text-sm">
                                        <div className="flex flex-col gap-3">
                                            <span>{player.nik || "-"}</span>
                                            {player.namaPasangan && (
                                                <span>
                                                    {player.nikPasangan || "-"}
                                                </span>
                                            )}
                                        </div>
                                    </td>

                                    <td className="whitespace-nowrap px-4 py-4 text-xs text-[#293d30] sm:px-5 sm:text-sm">
                                        {player.sektor}
                                    </td>

                                    <td className="whitespace-nowrap px-4 py-4 text-xs font-medium text-[#293d30] sm:px-5 sm:text-sm">
                                        #{player.ranking}
                                    </td>

                                    <td className="whitespace-nowrap px-4 py-4 text-xs text-[#293d30] sm:px-5 sm:text-sm">
                                        {formatPoin(player.poin)}
                                    </td>

                                    <td className="px-4 py-4 text-center sm:px-5">
                                        <Link
                                            href={`/admin/pemain/${player.id}`}
                                            className={btnBase}
                                        >
                                            Detail
                                        </Link>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <div className="flex flex-col items-center gap-3 border-t border-[#e1e6dc] px-3.5 py-4 sm:px-5">                <div className="flex justify-center">
                <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                />
            </div>
            </div>
        </div>
    );
}