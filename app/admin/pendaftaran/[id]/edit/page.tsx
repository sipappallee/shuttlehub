"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, ClipboardList, Wallet } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";

function formatRupiah(nominal: number) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(nominal || 0);
}

function formatTanggal(tanggal?: string) {
    if (!tanggal) return "-";

    const date = new Date(tanggal);

    return Number.isNaN(date.getTime())
        ? "-"
        : date.toLocaleDateString("id-ID", {
              day: "numeric",
              month: "long",
              year: "numeric",
          });
}

async function requestAPI(url: string, method: string, body?: object) {
    const token = localStorage.getItem("token_admin");

    if (!token) throw new Error("Sesi login telah berakhir.");

    const response = await fetch(`${API_URL}${url}`, {
        method,
        headers: {
            Authorization: `Bearer ${token}`,
            ...(body && { "Content-Type": "application/json" }),
        },
        ...(body && { body: JSON.stringify(body) }),
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Terjadi kesalahan.");
    }

    return result;
}

const statusConfig: Record<string, { label: string; badge: string; dot: string }> = {
    confirmed: {
        label: "Dikonfirmasi",
        badge: "bg-[#e6efe5] text-[#426448]",
        dot: "bg-[#426448]",
    },
    verified: {
        label: "Terverifikasi",
        badge: "bg-[#e6efe5] text-[#426448]",
        dot: "bg-[#426448]",
    },
    rejected: {
        label: "Ditolak",
        badge: "bg-[#fbeae8] text-[#b3392f]",
        dot: "bg-[#b3392f]",
    },
    pending: {
        label: "Menunggu",
        badge: "bg-[#f3ebdd] text-[#92713b]",
        dot: "bg-[#92713b]",
    },
};

function StatusBadge({ status }: { status: string }) {
    const config = statusConfig[status] || statusConfig.pending;

    return (
        <span
            className={`inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${config.badge}`}
        >
            <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
            {config.label}
        </span>
    );
}

function Card({
    title,
    description,
    action,
    children,
}: {
    title?: string;
    description?: string;
    action?: React.ReactNode;
    children: React.ReactNode;
}) {
    return (
        <section className="min-w-0 rounded-xl border border-[#e1e6dc] bg-white">
            {title && (
                <div className="flex flex-col gap-2 border-b border-[#e1e6dc] px-4 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-3 sm:px-5">
                    <div className="min-w-0">
                        <h2 className="text-sm font-semibold text-[#293d30] sm:text-base">
                            {title}
                        </h2>
                        {description && (
                            <p className="mt-1 text-xs text-[#667366] sm:text-sm">
                                {description}
                            </p>
                        )}
                    </div>
                    {action}
                </div>
            )}
            <div className="p-4 sm:p-5">{children}</div>
        </section>
    );
}

function Field({
    label,
    value,
}: {
    label: string;
    value?: string | number | null;
}) {
    return (
        <div className="min-w-0">
            <dt className="text-xs text-[#667366]">{label}</dt>
            <dd className="mt-1 break-words text-sm font-medium text-[#293d30]">
                {value !== undefined && value !== null && value !== "" ? value : "-"}
            </dd>
        </div>
    );
}

function FieldGrid({ children }: { children: React.ReactNode }) {
    return (
        <dl className="grid min-w-0 grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 sm:gap-y-5 lg:grid-cols-3">
            {children}
        </dl>
    );
}

function LoadingSkeleton() {
    return (
        <div className="animate-pulse space-y-5 sm:space-y-6">
            <div className="h-8 w-48 max-w-full rounded-lg bg-[#e1e6dc] sm:w-64" />
            <div className="h-24 rounded-xl bg-[#e1e6dc]" />
            <div className="h-56 rounded-xl bg-[#e1e6dc]" />
            <div className="h-56 rounded-xl bg-[#e1e6dc]" />
        </div>
    );
}

export default function EditPendaftaranPage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id as string;

    const [pendaftaran, setPendaftaran] = useState<any>(null);
    const [statusPembayaran, setStatusPembayaran] = useState("pending");
    const [statusPendaftaran, setStatusPendaftaran] = useState("pending");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [savingPembayaran, setSavingPembayaran] = useState(false);
    const [savingPendaftaran, setSavingPendaftaran] = useState(false);
    const [savingRefund, setSavingRefund] = useState(false);

    useEffect(() => {
        let active = true;

        async function fetchPendaftaran() {
            try {
                setLoading(true);
                setError("");

                const result = await requestAPI(`/pendaftaran/${id}`, "GET");
                if (!active) return;

                const data = result.data;
                setPendaftaran(data);
                setStatusPendaftaran(data.status_pendaftaran || "pending");
                setStatusPembayaran(data.pembayaran?.[0]?.status_pembayaran || "pending");
            } catch (err) {
                if (active) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Gagal mengambil data pendaftaran."
                    );
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        if (id) fetchPendaftaran();
        else {
            setError("ID pendaftaran tidak valid.");
            setLoading(false);
        }

        return () => {
            active = false;
        };
    }, [id]);

    const pembayaran = pendaftaran?.pembayaran?.[0];

    const handleSimpanPembayaran = async () => {
        if (!pembayaran) {
            alert("Data pembayaran tidak ditemukan.");
            return;
        }

        try {
            setSavingPembayaran(true);

            const result = await requestAPI(
                `/turnamen/${pendaftaran.turnamen_id.id}/pembayaran/${pembayaran.id}/status`,
                "PUT",
                { status_pembayaran: statusPembayaran }
            );

            setPendaftaran((prev: any) => ({
                ...prev,
                pembayaran: prev.pembayaran.map((item: any) =>
                    item.id === pembayaran.id
                        ? { ...item, status_pembayaran: statusPembayaran }
                        : item
                ),
            }));

            alert(result.message);
        } catch (err) {
            alert(err instanceof Error ? err.message : "Gagal mengubah status pembayaran.");
        } finally {
            setSavingPembayaran(false);
        }
    };

    const handleSimpanPendaftaran = async () => {
        try {
            setSavingPendaftaran(true);

            const result = await requestAPI(`/pendaftaran/${id}/status`, "PUT", {
                status_pendaftaran: statusPendaftaran,
            });

            setPendaftaran((prev: any) => ({
                ...prev,
                status_pendaftaran: statusPendaftaran,
            }));

            alert(result.message);
        } catch (err) {
            alert(err instanceof Error ? err.message : "Gagal mengubah status pendaftaran.");
        } finally {
            setSavingPendaftaran(false);
        }
    };

    const handleRefund = async () => {
        if (!pembayaran) {
            alert("Data pembayaran tidak ditemukan.");
            return;
        }

        if (
            pendaftaran.status_pendaftaran !== "rejected" ||
            pembayaran.status_pembayaran !== "verified"
        ) {
            alert("Refund hanya bisa dilakukan untuk pendaftaran yang ditolak dan pembayarannya sudah terverifikasi.");
            return;
        }

        if (pembayaran.status_refund === "refunded") {
            alert("Refund sudah tercatat.");
            return;
        }

        const nominal = Number(pembayaran.nominal).toLocaleString("id-ID");
        const konfirmasi = window.confirm(
            `Pastikan uang sebesar Rp${nominal} sudah dikembalikan kepada peserta melalui transfer manual. Lanjutkan mencatat refund?`
        );

        if (!konfirmasi) return;

        try {
            setSavingRefund(true);

            const result = await requestAPI(
                `/turnamen/${pendaftaran.turnamen_id.id}/pembayaran/${pembayaran.id}/refund`,
                "PUT",
                {}
            );

            setPendaftaran((prev: any) => ({
                ...prev,
                pembayaran: prev.pembayaran.map((item: any) =>
                    item.id === pembayaran.id
                        ? {
                              ...item,
                              status_refund: "refunded",
                              nominal_refund: result.data.nominal_refund,
                              tanggal_refund: result.data.tanggal_refund,
                          }
                        : item
                ),
            }));

            alert(result.message || "Refund berhasil dicatat.");
        } catch (err) {
            alert(err instanceof Error ? err.message : "Gagal mencatat refund.");
        } finally {
            setSavingRefund(false);
        }
    };

    return (
        <AdminLayout title="Edit Pendaftaran">
            <div className="mx-auto w-full max-w-5xl space-y-5 pb-8 sm:space-y-6 sm:pb-10">
                {loading ? (
                    <LoadingSkeleton />
                ) : error ? (
                    <Card>
                        <p className="font-semibold text-[#b3392f]">
                            Gagal memuat data
                        </p>
                        <p className="mt-2 break-words text-sm text-[#667366]">
                            {error}
                        </p>
                        <button
                            onClick={() => window.location.reload()}
                            className="mt-4 w-full rounded-lg bg-[#426448] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#526b53] sm:w-auto"
                        >
                            Coba Lagi
                        </button>
                    </Card>
                ) : pendaftaran ? (
                    <>
                        <header className="min-w-0">
                            <button
                                onClick={() => router.back()}
                                className="mb-3 inline-flex items-center gap-2 text-sm text-[#667366] transition hover:text-[#426448] sm:mb-4"
                            >
                                <ArrowLeft size={16} />
                                Kembali
                            </button>

                            <div className="flex min-w-0 flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                                <div className="min-w-0">
                                    <h1 className="text-xl font-semibold tracking-tight text-[#293d30] sm:text-2xl">
                                        Edit Pendaftaran
                                    </h1>
                                    <p className="mt-1 break-words text-xs text-[#667366] sm:text-sm">
                                        Kode{" "}
                                        <span className="font-medium text-[#293d30]">
                                            {pendaftaran.kode_pendaftaran}
                                        </span>
                                    </p>
                                </div>
                                <StatusBadge status={pendaftaran.status_pendaftaran} />
                            </div>
                        </header>

                        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-[#e1e6dc] bg-[#e1e6dc] sm:grid-cols-2 lg:grid-cols-4">
                            {[
                                ["Turnamen", pendaftaran.turnamen_id?.nama || "-"],
                                [
                                    "Kategori",
                                    `${pendaftaran.kelas_turnamen_id?.sektor || "-"} - ${pendaftaran.kelas_turnamen_id?.kategori_usia || "-"}`,
                                ],
                                ["Tanggal Pendaftaran", formatTanggal(pendaftaran.tanggal_daftar)],
                            ].map(([label, value]) => (
                                <div key={label} className="min-w-0 bg-white p-4 sm:p-5">
                                    <p className="text-xs text-[#667366]">{label}</p>
                                    <p className="mt-1.5 break-words text-sm font-medium text-[#293d30]">
                                        {value}
                                    </p>
                                </div>
                            ))}
                            <div className="min-w-0 bg-white p-4 sm:p-5">
                                <p className="text-xs text-[#667366]">Total Biaya</p>
                                <p className="mt-1 text-lg font-semibold text-[#426448] sm:text-xl">
                                    {formatRupiah(pendaftaran.total_biaya)}
                                </p>
                            </div>
                        </div>

                        <Card
                            title="Informasi Turnamen"
                            description="Jadwal dan lokasi turnamen yang diikuti."
                        >
                            <FieldGrid>
                                <Field
                                    label="Tanggal Mulai"
                                    value={formatTanggal(pendaftaran.turnamen_id?.tanggal_mulai)}
                                />
                                <Field
                                    label="Tanggal Berakhir"
                                    value={formatTanggal(pendaftaran.turnamen_id?.tanggal_berakhir)}
                                />
                                <Field label="Venue" value={pendaftaran.turnamen_id?.venue} />
                                <Field label="Alamat" value={pendaftaran.turnamen_id?.alamat} />
                            </FieldGrid>
                        </Card>

                        <Card
                            title="Verifikasi Pembayaran"
                            description="Periksa dan kelola status pembayaran peserta."
                            action={
                                pembayaran && (
                                    <StatusBadge status={pembayaran.status_pembayaran} />
                                )
                            }
                        >
                            {pembayaran ? (
                                <div className="min-w-0 space-y-5">
                                    <FieldGrid>
                                        <Field
                                            label="Metode Pembayaran"
                                            value={pembayaran.metode_pembayaran}
                                        />
                                        <Field
                                            label="Nominal"
                                            value={formatRupiah(pembayaran.nominal)}
                                        />
                                        <Field
                                            label="Status Pembayaran"
                                            value={
                                                statusConfig[pembayaran.status_pembayaran]?.label ||
                                                "Menunggu"
                                            }
                                        />
                                    </FieldGrid>

                                    <div className="border-t border-[#e1e6dc] pt-5">
                                        <label className="mb-2 block text-sm font-medium text-[#293d30]">
                                            Ubah Status Pembayaran
                                        </label>
                                        <select
                                            value={statusPembayaran}
                                            onChange={(e) => setStatusPembayaran(e.target.value)}
                                            disabled={pembayaran.status_pembayaran !== "pending"}
                                            className="w-full rounded-lg border border-[#d8e1d6] bg-white px-4 py-2.5 text-sm text-[#293d30] outline-none focus:border-[#426448] focus:ring-2 focus:ring-[#e6efe5] disabled:bg-[#f5f6f1] sm:max-w-sm"
                                        >
                                            <option value="pending">Menunggu</option>
                                            <option value="verified">Terverifikasi</option>
                                            <option value="rejected">Ditolak</option>
                                        </select>

                                        {pembayaran.status_pembayaran !== "pending" && (
                                            <p className="mt-2 text-xs leading-relaxed text-[#667366]">
                                                Status pembayaran sudah diproses dan tidak dapat diubah kembali.
                                            </p>
                                        )}

                                        <div className="mt-5 flex justify-end">
                                            <button
                                                onClick={handleSimpanPembayaran}
                                                disabled={
                                                    savingPembayaran ||
                                                    pembayaran.status_pembayaran !== "pending" ||
                                                    statusPembayaran === pembayaran.status_pembayaran
                                                }
                                                className="w-full rounded-lg bg-[#426448] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#526b53] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                                            >
                                                {savingPembayaran ? "Menyimpan..." : "Simpan Pembayaran"}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <p className="py-5 text-center text-sm text-[#667366]">
                                    Belum ada data pembayaran.
                                </p>
                            )}
                        </Card>

                        <Card
                            title="Status Pendaftaran"
                            description="Kelola konfirmasi keikutsertaan peserta."
                        >
                            <div className="min-w-0 space-y-5">
                                <div className="flex min-w-0 items-center justify-between gap-3 rounded-lg bg-[#f7f9f5] p-3.5 sm:p-4">
                                    <div className="min-w-0">
                                        <p className="text-xs text-[#667366]">Status Saat Ini</p>
                                        <div className="mt-2">
                                            <StatusBadge status={pendaftaran.status_pendaftaran} />
                                        </div>
                                    </div>
                                    <ClipboardList
                                        size={22}
                                        className="shrink-0 text-[#426448]"
                                        strokeWidth={1.6}
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium text-[#293d30]">
                                        Ubah Status Pendaftaran
                                    </label>
                                    <select
                                        value={statusPendaftaran}
                                        onChange={(e) => setStatusPendaftaran(e.target.value)}
                                        className="w-full rounded-lg border border-[#d8e1d6] bg-white px-4 py-2.5 text-sm text-[#293d30] outline-none focus:border-[#426448] focus:ring-2 focus:ring-[#e6efe5] sm:max-w-sm"
                                    >
                                        <option value="pending">Menunggu</option>
                                        <option value="confirmed">Dikonfirmasi</option>
                                        <option value="rejected">Ditolak</option>
                                    </select>
                                </div>

                                <p className="text-xs leading-relaxed text-[#667366]">
                                    Pastikan data peserta dan pembayaran sudah diperiksa sebelum mengonfirmasi pendaftaran.
                                </p>

                                <div className="flex justify-end border-t border-[#e1e6dc] pt-5">
                                    <button
                                        onClick={handleSimpanPendaftaran}
                                        disabled={
                                            savingPendaftaran ||
                                            statusPendaftaran === pendaftaran.status_pendaftaran
                                        }
                                        className="w-full rounded-lg bg-[#426448] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#526b53] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                                    >
                                        {savingPendaftaran
                                            ? "Menyimpan..."
                                            : "Simpan Status Pendaftaran"}
                                    </button>
                                </div>
                            </div>
                        </Card>

                        {pendaftaran.status_pendaftaran === "rejected" &&
                            pembayaran?.status_pembayaran === "verified" && (
                                <Card
                                    title="Pengembalian Dana"
                                    description="Pencatatan pengembalian dana kepada peserta."
                                    action={
                                        <span
                                            className={`inline-flex w-fit rounded-full px-2.5 py-1 text-xs font-medium ${
                                                pembayaran.status_refund === "refunded"
                                                    ? "bg-[#e6efe5] text-[#426448]"
                                                    : "bg-[#f3ebdd] text-[#92713b]"
                                            }`}
                                        >
                                            {pembayaran.status_refund === "refunded"
                                                ? "Sudah Dikembalikan"
                                                : "Belum Dikembalikan"}
                                        </span>
                                    }
                                >
                                    <div className="flex min-w-0 items-start gap-3">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#f3ebdd] text-[#92713b]">
                                            <Wallet size={20} />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-xs text-[#667366]">
                                                Nominal Pengembalian
                                            </p>
                                            <p className="mt-1 break-words text-lg font-semibold text-[#293d30] sm:text-xl">
                                                {formatRupiah(pembayaran.nominal)}
                                            </p>
                                        </div>
                                    </div>

                                    {pembayaran.status_refund === "refunded" ? (
                                        <p className="mt-5 border-t border-[#e1e6dc] pt-4 text-sm leading-relaxed text-[#667366]">
                                            Refund dicatat pada{" "}
                                            <span className="font-medium text-[#293d30]">
                                                {formatTanggal(pembayaran.tanggal_refund)}
                                            </span>.
                                        </p>
                                    ) : (
                                        <>
                                            <p className="mt-5 border-t border-[#e1e6dc] pt-4 text-sm leading-relaxed text-[#667366]">
                                                Pastikan dana peserta sudah dikembalikan secara manual sebelum mencatat refund.
                                            </p>
                                            <div className="mt-4 flex justify-end">
                                                <button
                                                    onClick={handleRefund}
                                                    disabled={savingRefund}
                                                    className="w-full rounded-lg bg-[#426448] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#526b53] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                                                >
                                                    {savingRefund
                                                        ? "Memproses..."
                                                        : "Konfirmasi Refund"}
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </Card>
                            )}
                    </>
                ) : null}
            </div>
        </AdminLayout>
    );
}