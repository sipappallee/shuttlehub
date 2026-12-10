"use client";

import { FormEvent, useState } from "react";
import { X, Eye, EyeOff, UserPlus, UserRound, Mail, LockKeyhole, ShieldCheck, Loader2 } from "lucide-react";
import { Pengguna } from "@/lib/auth-api";
import { createPengguna, updatePengguna, PenggunaPayload } from "@/lib/auth-api";

type PenggunaFormProps = {
    pengguna?: Pengguna | null;
    onClose: () => void;
    onSuccess: () => void;
};

export default function PenggunaForm({
    pengguna,
    onClose,
    onSuccess,
}: PenggunaFormProps) {
    const isEdit = !!pengguna;

    const [name, setName] = useState(pengguna?.name || "");
    const [email, setEmail] = useState(pengguna?.email || "");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState<"admin" | "wasit">(
        pengguna?.role || "wasit"
    );
    const [statusAkun, setStatusAkun] = useState<"aktif" | "nonaktif">(
        pengguna?.status_akun || "aktif"
    );

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const data: PenggunaPayload = {
                name,
                email,
                role,
                ...(password ? { password } : {}),
            };

            if (isEdit && pengguna) {
                data.status_akun = statusAkun;
                await updatePengguna(pengguna.id, data);
            } else {
                if (!password) {
                    setError("Password wajib diisi.");
                    setLoading(false);
                    return;
                }

                await createPengguna(data);
            }

            onSuccess();
            onClose();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Gagal menyimpan akun."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#17251B]/45 p-3 backdrop-blur-[3px] sm:p-4">
            <div className="max-h-[calc(100dvh-1.5rem)] w-full max-w-lg overflow-y-auto overscroll-contain rounded-2xl border border-[#e8ede5] bg-white shadow-2xl sm:max-h-[90vh]">
                <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[#edf0eb] bg-white px-4 py-4 sm:px-6 sm:py-5">
                    <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF0E8] text-[#426448] sm:h-11 sm:w-11">
                            {isEdit ? (
                                <UserRound size={21} />
                            ) : (
                                <UserPlus size={21} />
                            )}
                        </div>

                        <div className="min-w-0">
                            <h2 className="text-base font-semibold text-[#26382B] sm:text-lg">
                                {isEdit ? "Edit Akun" : "Tambah Akun"}
                            </h2>
                            <p className="mt-0.5 text-xs text-gray-500">
                                {isEdit
                                    ? "Perbarui informasi akun."
                                    : "Tambahkan akun Admin atau Wasit baru."}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="shrink-0 rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
                    >
                        <X size={19} />
                    </button>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-5 p-4 sm:p-6"
                >
                    <div>
                        <label className="mb-2 block text-sm font-medium text-[#344035]">
                            Nama Lengkap
                        </label>

                        <div className="relative">
                            <UserRound
                                size={17}
                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                            />
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Masukkan nama lengkap"
                                required
                                className="w-full min-w-0 rounded-xl border border-[#e1e6dc] bg-white py-3 pl-10 pr-4 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-[#718D72] focus:ring-2 focus:ring-[#EAF0E8]"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-[#344035]">
                            Email
                        </label>

                        <div className="relative">
                            <Mail
                                size={17}
                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                            />
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="contoh@email.com"
                                required
                                className="w-full min-w-0 rounded-xl border border-[#e1e6dc] bg-white py-3 pl-10 pr-4 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-[#718D72] focus:ring-2 focus:ring-[#EAF0E8]"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-[#344035]">
                            Password{" "}
                            {isEdit && (
                                <span className="font-normal text-gray-400">
                                    (Opsional)
                                </span>
                            )}
                        </label>

                        <div className="relative">
                            <LockKeyhole
                                size={17}
                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <input
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required={!isEdit}
                                minLength={6}
                                placeholder={
                                    isEdit
                                        ? "Kosongkan jika tidak ingin mengganti"
                                        : "Masukkan password"
                                }
                                className="w-full min-w-0 rounded-xl border border-[#e1e6dc] bg-white py-3 pl-10 pr-12 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-[#718D72] focus:ring-2 focus:ring-[#EAF0E8]"
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-gray-600"
                            >
                                {showPassword ? (
                                    <EyeOff size={18} />
                                ) : (
                                    <Eye size={18} />
                                )}
                            </button>
                        </div>

                        <p className="mt-1.5 text-xs text-gray-400">
                            Minimal 6 karakter.
                        </p>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-[#344035]">
                            Role Akun
                        </label>

                        <div className="relative">
                            <ShieldCheck
                                size={17}
                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <select
                                value={role}
                                onChange={(e) =>
                                    setRole(e.target.value as "admin" | "wasit")
                                }
                                className="w-full min-w-0 appearance-none rounded-xl border border-[#e1e6dc] bg-white py-3 pl-10 pr-4 text-sm text-gray-700 outline-none transition focus:border-[#718D72] focus:ring-2 focus:ring-[#EAF0E8]"
                            >
                                <option value="admin">Admin</option>
                                <option value="wasit">Wasit</option>
                            </select>
                        </div>
                    </div>

                    {isEdit && (
                        <div>
                            <label className="mb-2 block text-sm font-medium text-[#344035]">
                                Status Akun
                            </label>

                            <select
                                value={statusAkun}
                                onChange={(e) =>
                                    setStatusAkun(
                                        e.target.value as "aktif" | "nonaktif"
                                    )
                                }
                                className="w-full min-w-0 rounded-xl border border-[#e1e6dc] bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-[#718D72] focus:ring-2 focus:ring-[#EAF0E8]"
                            >
                                <option value="aktif">Aktif</option>
                                <option value="nonaktif">Nonaktif</option>
                            </select>
                        </div>
                    )}

                    {error && (
                        <div className="break-words rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                            {error}
                        </div>
                    )}

                    <div className="flex flex-col-reverse gap-2 border-t border-[#edf0eb] pt-5 sm:flex-row sm:justify-end sm:gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={loading}
                            className="w-full rounded-xl border border-[#e1e6dc] px-5 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50 sm:w-auto"
                        >
                            Batal
                        </button>

                        <button
                            type="submit"
                            disabled={loading}
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#344F3A] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#263D2C] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                        >
                            {loading ? (
                                <>
                                    <Loader2 size={16} className="animate-spin" />
                                    Menyimpan...
                                </>
                            ) : (
                                isEdit ? "Simpan Perubahan" : "Simpan Akun"
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}