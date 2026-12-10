"use client";

import { useEffect, useState } from "react";
import { Users, Trash2 } from "lucide-react";
import { Pengguna } from "@/lib/auth-api";
import Pagination from "@/components/Pagination";

type PenggunaTableProps = {
    pengguna: Pengguna[];
    onEdit: (pengguna: Pengguna) => void;
    onDetail: (pengguna: Pengguna) => void;
    onDelete: (pengguna: Pengguna) => void;
};

const ITEMS_PER_PAGE = 5;

export default function PenggunaTable({
    pengguna,
    onEdit,
    onDetail,
    onDelete,
}: PenggunaTableProps) {
    const [currentPage, setCurrentPage] = useState(1);

    const totalPages = Math.ceil(pengguna.length / ITEMS_PER_PAGE);

    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const paginatedPengguna = pengguna.slice(
        startIndex,
        startIndex + ITEMS_PER_PAGE
    );

    useEffect(() => {
        setCurrentPage(1);
    }, [pengguna]);

    useEffect(() => {
        if (totalPages > 0 && currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    const handleDelete = (item: Pengguna) => {
        const confirmed = window.confirm(
            `Yakin ingin menghapus akun ${item.name}?`
        );

        if (confirmed) {
            onDelete(item);
        }
    };

    if (pengguna.length === 0) {
        return (
            <div className="p-8 text-center sm:p-12">
                <Users
                    size={34}
                    strokeWidth={1.5}
                    className="mx-auto text-gray-300"
                />
                <p className="mt-3 text-sm font-medium text-gray-600">
                    Akun tidak ditemukan
                </p>
                <p className="mt-1 text-xs text-gray-400">
                    Coba ubah kata kunci atau filter pencarian.
                </p>
            </div>
        );
    }

    return (
        <div className="min-w-0">
            <div className="w-full overflow-x-auto">
                <table className="w-full min-w-[750px] text-left text-sm">
                    <thead className="bg-[#F7F9F6] text-xs font-semibold text-gray-500">
                        <tr>
                            <th className="whitespace-nowrap px-4 py-3.5 sm:px-6 sm:py-4">
                                Nama
                            </th>
                            <th className="whitespace-nowrap px-4 py-3.5 sm:px-6 sm:py-4">
                                Email
                            </th>
                            <th className="whitespace-nowrap px-4 py-3.5 sm:px-6 sm:py-4">
                                Role
                            </th>
                            <th className="whitespace-nowrap px-4 py-3.5 sm:px-6 sm:py-4">
                                Status
                            </th>
                            <th className="whitespace-nowrap px-4 py-3.5 text-center sm:px-6 sm:py-4">
                                Aksi
                            </th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-[#edf0eb]">
                        {paginatedPengguna.map((item) => (
                            <tr
                                key={item.id}
                                className="transition-colors hover:bg-[#FAFCF9]"
                            >
                                <td className="whitespace-nowrap px-4 py-3.5 sm:px-6 sm:py-4">
                                    <span className="font-medium text-[#344035]">
                                        {item.name}
                                    </span>
                                </td>

                                <td className="whitespace-nowrap px-4 py-3.5 text-gray-500 sm:px-6 sm:py-4">
                                    {item.email}
                                </td>

                                <td className="whitespace-nowrap px-4 py-3.5 sm:px-6 sm:py-4">
                                    <span
                                        className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${item.role === "admin"
                                            ? "bg-[#E8EDF5] text-[#45658F]"
                                            : "bg-[#E6EFE5] text-[#426448]"
                                            }`}
                                    >
                                        {item.role === "admin" ? "Admin" : "Wasit"}
                                    </span>
                                </td>

                                <td className="whitespace-nowrap px-4 py-3.5 sm:px-6 sm:py-4">
                                    <span
                                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${item.status_akun === "aktif"
                                            ? "bg-[#EAF4EB] text-[#3D7548]"
                                            : "bg-gray-100 text-gray-500"
                                            }`}
                                    >
                                        <span
                                            className={`h-1.5 w-1.5 rounded-full ${item.status_akun === "aktif"
                                                ? "bg-[#4B9A5B]"
                                                : "bg-gray-400"
                                                }`}
                                        />
                                        {item.status_akun === "aktif"
                                            ? "Aktif"
                                            : "Nonaktif"}
                                    </span>
                                </td>

                                <td className="whitespace-nowrap px-4 py-3.5 sm:px-6 sm:py-4">
                                    <div className="flex items-center justify-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => onDetail(item)}
                                            className="whitespace-nowrap rounded-lg border border-[#E1E6DC] px-2.5 py-2 text-[11px] font-semibold text-[#426448] transition hover:bg-[#F3F6F1] sm:px-3 sm:text-xs"
                                        >
                                            Detail
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => onEdit(item)}
                                            className="whitespace-nowrap rounded-lg bg-[#426448] px-2.5 py-2 text-[11px] font-semibold text-white transition hover:bg-[#526B53] sm:px-3 sm:text-xs"
                                        >
                                            Edit
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => handleDelete(item)}
                                            className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-[#F0D6D3] px-2.5 py-2 text-[11px] font-semibold text-[#B64B43] transition hover:bg-[#FFF5F4] sm:px-3 sm:text-xs"
                                        >
                                            <Trash2 size={14} />
                                            Hapus
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="flex flex-col gap-4 border-t border-[#E1E6DC] px-4 py-4 sm:px-5">
                <div className="flex justify-center">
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