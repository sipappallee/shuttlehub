"use client";

import Link from "next/link";
import { Eye, EyeOff, FileText } from "lucide-react";

export type LiveMatch = {
    id: number;
    turnamen: string;
    sektor: string;
    babak: string;
    pemain1: string;
    pemain2: string;
    court: string;
    wasit: string;
    skor1: number;
    skor2: number;
    status: "Berlangsung" | "Terjadwal" | "Selesai";
    publik: boolean;
};

type LiveScoreTableProps = {
    matches: LiveMatch[];
};

export default function LiveScoreTable({
    matches,
}: LiveScoreTableProps) {
    if (matches.length === 0) {
        return (
            <div className="px-5 py-14 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#E6EFE5] text-[#426448]">
                    <FileText size={21} strokeWidth={1.8} />
                </div>

                <p className="mt-3 text-sm font-medium text-[#293d30]">
                    Pertandingan tidak ditemukan
                </p>

                <p className="mt-1 text-xs text-[#667366]">
                    Coba gunakan kata kunci atau filter status lainnya.
                </p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
                <thead className="bg-[#edf3ea] text-xs text-[#667366]">
                    <tr>
                        <th className="whitespace-nowrap px-5 py-4 font-semibold">
                            Pertandingan
                        </th>
                        <th className="whitespace-nowrap px-5 py-4 font-semibold">
                            Pemain
                        </th>
                        <th className="whitespace-nowrap px-5 py-4 font-semibold">
                            Wasit
                        </th>
                        <th className="whitespace-nowrap px-5 py-4 font-semibold">
                            Status
                        </th>
                        <th className="whitespace-nowrap px-5 py-4 font-semibold">
                            Publikasi
                        </th>
                        <th className="whitespace-nowrap px-5 py-4 text-center font-semibold">
                            Aksi
                        </th>
                    </tr>
                </thead>

                <tbody className="divide-y divide-[#e1e6dc]">
                    {matches.map((match) => (
                        <tr
                            key={match.id}
                            className="transition hover:bg-[#FAFBF9]"
                        >
                            <td className="whitespace-nowrap px-5 py-4">
                                <p className="font-medium text-[#293d30]">
                                    {match.turnamen}
                                </p>

                                <p className="mt-1 text-xs text-[#667366]">
                                    {match.sektor} · {match.babak} · {match.court}
                                </p>
                            </td>

                            <td className="min-w-52 px-5 py-4">
                                <p className="font-medium text-[#293d30]">
                                    {match.pemain1}
                                </p>
                                <p className="font-bold text-[#667366]">
                                    vs
                                </p>
                                <p className="mt-1 text-[#293d30]">
                                    {match.pemain2}
                                </p>
                            </td>

                            <td className="whitespace-nowrap px-5 py-4 text-[#667366]">
                                {match.wasit}
                            </td>

                            <td className="whitespace-nowrap px-5 py-4">
                                <span
                                    className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-medium ${
                                        match.status === "Berlangsung"
                                            ? "bg-[#E6EFE5] text-[#426448]"
                                            : match.status === "Selesai"
                                                ? "bg-[#EDEAE2] text-[#766B52]"
                                                : "bg-[#F3EBDD] text-[#92713B]"
                                    }`}
                                >
                                    {match.status}
                                </span>
                            </td>

                            <td className="whitespace-nowrap px-5 py-4">
                                {match.publik ? (
                                    <span className="inline-flex items-center gap-2 rounded-lg bg-[#E6EFE5] px-3 py-2 text-xs font-medium text-[#426448]">
                                        <Eye size={14} />
                                        Tampil di Publik
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center gap-2 rounded-lg bg-[#F1F2EF] px-3 py-2 text-xs font-medium text-[#667366]">
                                        <EyeOff size={14} />
                                        Belum Tampil
                                    </span>
                                )}
                            </td>

                            <td className="whitespace-nowrap px-5 py-4 text-center">
                                <Link
                                    href={`/admin/live-score/${match.id}`}
                                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#dce5d9] px-3 py-2 text-xs font-medium text-[#426448] transition hover:border-[#c9d6c6] hover:bg-[#E6EFE5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#426448]"
                                >
                                    Detail
                                </Link>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}