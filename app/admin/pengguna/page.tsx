"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, Users, ShieldCheck, Gavel, Search } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { getPengguna, deletePengguna, Pengguna } from "@/lib/auth-api";
import PenggunaForm from "@/components/admin/pengguna/PenggunaForm";
import PenggunaTable from "@/components/admin/pengguna/PenggunaTable";

export default function PenggunaPage() {
    const [pengguna, setPengguna] = useState<Pengguna[]>([]);
    const [search, setSearch] = useState("");
    const [filterRole, setFilterRole] = useState("Semua Role");
    const [filterStatus, setFilterStatus] = useState("Semua Status");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [detailPengguna, setDetailPengguna] = useState<Pengguna | null>(null);
    const [showForm, setShowForm] = useState(false);
    const [selectedPengguna, setSelectedPengguna] = useState<Pengguna | null>(null);

    const fetchPengguna = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getPengguna();
            setPengguna(data);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Gagal mengambil data akun."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleDeletePengguna = async (item: Pengguna) => {
        try {
            await deletePengguna(item.id);

            setPengguna((prev) =>
                prev.filter((pengguna) => pengguna.id !== item.id)
            );

            if (detailPengguna?.id === item.id) {
                setDetailPengguna(null);
            }

            alert("Akun berhasil dihapus.");
        } catch (err) {
            alert(
                err instanceof Error
                    ? err.message
                    : "Gagal menghapus akun."
            );
        }
    };

    useEffect(() => {
        fetchPengguna();
    }, []);

    const statistics = [
        {
            label: "Total Akun",
            value: pengguna.length,
            description: "Seluruh akun terdaftar",
            Icon: Users,
            iconColor: "bg-[#E6EFE5] text-[#426448]",
        },
        {
            label: "Admin",
            value: pengguna.filter((item) => item.role === "admin").length,
            description: "Akun administrator",
            Icon: ShieldCheck,
            iconColor: "bg-[#E8EDF5] text-[#45658F]",
        },
        {
            label: "Wasit",
            value: pengguna.filter((item) => item.role === "wasit").length,
            description: "Akun petugas pertandingan",
            Icon: Gavel,
            iconColor: "bg-[#F3EBDD] text-[#92713B]",
        },
        {
            label: "Akun Aktif",
            value: pengguna.filter((item) => item.status_akun === "aktif").length,
            description: "Akun yang dapat digunakan",
            Icon: ShieldCheck,
            iconColor: "bg-[#E6EFE5] text-[#426448]",
        },
    ];

    const filteredPengguna = useMemo(() => {
        const keyword = search.toLowerCase();

        return pengguna.filter((item) => {
            const cocokSearch =
                item.name.toLowerCase().includes(keyword) ||
                item.email.toLowerCase().includes(keyword);

            const cocokRole =
                filterRole === "Semua Role" ||
                item.role === filterRole;

            const cocokStatus =
                filterStatus === "Semua Status" ||
                item.status_akun === filterStatus;

            return cocokSearch && cocokRole && cocokStatus;
        });
    }, [pengguna, search, filterRole, filterStatus]);

    return (
        <AdminLayout title="Kelola Akun">
            <div className="mx-auto w-full min-w-0 max-w-7xl space-y-6 overflow-hidden pb-6 sm:space-y-8 sm:pb-10">
                <div className="flex min-w-0 flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div className="min-w-0">
                        <h1 className="text-xl font-semibold text-[#26382B] sm:text-2xl">
                            Kelola Akun
                        </h1>
                        <p className="mt-1 text-xs leading-5 text-gray-500 sm:text-sm">
                            Kelola akun Admin dan Wasit ShuttleHub.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => {
                            setSelectedPengguna(null);
                            setShowForm(true);
                        }}
                        className="flex w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-[#344F3A] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#263D2C] sm:w-auto sm:py-2.5"
                    >
                        <Plus size={18} />
                        Tambah Akun
                    </button>
                </div>

                <section className="space-y-3 sm:space-y-4">
                    <h2 className="text-base font-semibold text-[#26382B] sm:text-lg">
                        Ringkasan Akun
                    </h2>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
                        {statistics.map((item) => {
                            const Icon = item.Icon;

                            return (
                                <div
                                    key={item.label}
                                    className="min-w-0 rounded-xl border border-[#e1e6dc] bg-white p-3.5 transition hover:border-[#c9d6c6] hover:shadow-sm sm:p-5"
                                >
                                    <div className="flex min-w-0 items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <p className="text-xs font-medium text-gray-500 sm:text-sm">
                                                {item.label}
                                            </p>

                                            <p className="mt-2 text-2xl font-semibold text-[#344035] sm:text-3xl">
                                                {item.value}
                                            </p>

                                            <p className="mt-1 text-[10px] leading-4 text-gray-400 sm:text-xs">
                                                {item.description}
                                            </p>
                                        </div>

                                        <div
                                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg sm:h-11 sm:w-11 sm:rounded-xl ${item.iconColor}`}
                                        >
                                            <Icon size={19} strokeWidth={1.8} className="sm:hidden" />
                                            <Icon size={21} strokeWidth={1.8} className="hidden sm:block" />
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>

                <section className="min-w-0 space-y-3 sm:space-y-4">
                    <h2 className="text-base font-semibold text-[#26382B] sm:text-lg">
                        Daftar Akun
                    </h2>

                    <div className="min-w-0 overflow-hidden rounded-xl border border-[#e1e6dc] bg-white">
                        <div className="flex min-w-0 flex-col gap-3 border-b border-gray-100 p-3 sm:p-4 lg:flex-row">
                            <div className="relative min-w-0 flex-1">
                                <Search
                                    size={17}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                />

                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari nama atau email..."
                                    className="w-full rounded-lg border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#344F3A] sm:py-2.5"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:flex">
                                <select
                                    value={filterRole}
                                    onChange={(e) => setFilterRole(e.target.value)}
                                    className="min-w-0 w-full rounded-lg border border-gray-200 px-2.5 py-3 text-xs text-gray-600 outline-none transition focus:border-[#344F3A] sm:px-3 sm:py-2.5 sm:text-sm lg:w-auto"
                                >
                                    <option>Semua Role</option>
                                    <option value="admin">Admin</option>
                                    <option value="wasit">Wasit</option>
                                </select>

                                <select
                                    value={filterStatus}
                                    onChange={(e) => setFilterStatus(e.target.value)}
                                    className="min-w-0 w-full rounded-lg border border-gray-200 px-2.5 py-3 text-xs text-gray-600 outline-none transition focus:border-[#344F3A] sm:px-3 sm:py-2.5 sm:text-sm lg:w-auto"
                                >
                                    <option>Semua Status</option>
                                    <option value="aktif">Aktif</option>
                                    <option value="nonaktif">Nonaktif</option>
                                </select>
                            </div>
                        </div>

                        {loading ? (
                            <div className="p-10 text-center text-sm text-gray-500 sm:p-12">
                                Memuat data akun...
                            </div>
                        ) : error ? (
                            <div className="p-6 text-center sm:p-10">
                                <p className="text-sm text-red-500">
                                    {error}
                                </p>

                                <button
                                    onClick={fetchPengguna}
                                    className="mt-3 text-sm font-medium text-[#344F3A] hover:underline"
                                >
                                    Coba lagi
                                </button>
                            </div>
                        ) : filteredPengguna.length === 0 ? (
                            <div className="p-8 text-center sm:p-12">
                                <Users
                                    size={32}
                                    className="mx-auto text-gray-300"
                                />

                                <p className="mt-3 text-sm font-medium text-gray-600">
                                    Akun tidak ditemukan
                                </p>

                                <p className="mt-1 text-xs text-gray-400">
                                    Coba ubah kata kunci atau filter pencarian.
                                </p>
                            </div>
                        ) : (
                            <div className="w-full overflow-x-auto">
                                <PenggunaTable
                                    pengguna={filteredPengguna}
                                    onEdit={(item) => {
                                        setSelectedPengguna(item);
                                        setShowForm(true);
                                    }}
                                    onDetail={(item) => setDetailPengguna(item)}
                                    onDelete={handleDeletePengguna}
                                />
                            </div>
                        )}
                    </div>
                </section>
            </div>

            {showForm && (
                <PenggunaForm
                    pengguna={selectedPengguna}
                    onClose={() => {
                        setShowForm(false);
                        setSelectedPengguna(null);
                    }}
                    onSuccess={fetchPengguna}
                />
            )}

            {detailPengguna && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#17231B]/50 p-3 backdrop-blur-sm sm:p-4"
                    onClick={() => setDetailPengguna(null)}
                >
                    <div
                        className="my-auto w-full max-w-lg overflow-hidden rounded-xl bg-white shadow-2xl sm:rounded-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="space-y-4 p-4 sm:space-y-5 sm:p-7">
                            <div>
                                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#344035]">
                                    <span className="h-4 w-1 rounded-full bg-[#7EAD82]" />
                                    Informasi Akun
                                </h3>

                                <div className="overflow-hidden rounded-xl border border-[#E8EDE7]">
                                    <div className="flex items-center justify-between gap-3 border-b border-[#E8EDE7] px-3 py-3 sm:px-4 sm:py-3.5">
                                        <span className="shrink-0 text-xs text-gray-500 sm:text-sm">
                                            ID Akun
                                        </span>
                                        <span className="text-right text-xs font-semibold text-[#344035] sm:text-sm">
                                            #{detailPengguna.id}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between gap-3 border-b border-[#E8EDE7] px-3 py-3 sm:px-4 sm:py-3.5">
                                        <span className="shrink-0 text-xs text-gray-500 sm:text-sm">
                                            Nama Lengkap
                                        </span>
                                        <span className="max-w-[65%] break-words text-right text-xs font-medium text-[#344035] sm:text-sm">
                                            {detailPengguna.name}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between gap-3 px-3 py-3 sm:px-4 sm:py-3.5">
                                        <span className="shrink-0 text-xs text-gray-500 sm:text-sm">
                                            Email
                                        </span>
                                        <span className="max-w-[65%] break-all text-right text-xs font-medium text-[#344035] sm:text-sm">
                                            {detailPengguna.email}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#344035]">
                                    <span className="h-4 w-1 rounded-full bg-[#7EAD82]" />
                                    Hak Akses & Status
                                </h3>

                                <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                                    <div className="min-w-0 rounded-xl border border-[#E8EDE7] bg-[#FAFCF9] p-3 sm:p-4">
                                        <p className="text-[11px] text-gray-500 sm:text-xs">
                                            Role Pengguna
                                        </p>
                                        <span
                                            className={`mt-3 inline-flex rounded-full px-2.5 py-1.5 text-[11px] font-semibold sm:px-3 sm:text-xs ${detailPengguna.role === "admin"
                                                ? "bg-[#E8EDF5] text-[#45658F]"
                                                : "bg-[#E6EFE5] text-[#426448]"
                                                }`}
                                        >
                                            {detailPengguna.role === "admin" ? "Admin" : "Wasit"}
                                        </span>
                                    </div>

                                    <div className="min-w-0 rounded-xl border border-[#E8EDE7] bg-[#FAFCF9] p-3 sm:p-4">
                                        <p className="text-[11px] text-gray-500 sm:text-xs">
                                            Status Akun
                                        </p>
                                        <span
                                            className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-semibold sm:px-3 sm:text-xs ${detailPengguna.status_akun === "aktif"
                                                ? "bg-[#EAF4EB] text-[#3D7548]"
                                                : "bg-gray-100 text-gray-500"
                                                }`}
                                        >
                                            <span
                                                className={`h-1.5 w-1.5 rounded-full ${detailPengguna.status_akun === "aktif"
                                                    ? "bg-[#4B9A5B]"
                                                    : "bg-gray-400"
                                                    }`}
                                            />
                                            {detailPengguna.status_akun === "aktif" ? "Aktif" : "Nonaktif"}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => setDetailPengguna(null)}
                                className="w-full rounded-xl bg-[#344035] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#263329]"
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}