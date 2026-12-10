"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, FileText } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { getRegistrationById, RegistrationDetail } from "@/lib/registration-api";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";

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

    if (Number.isNaN(date.getTime())) return tanggal;

    return date.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
}

function getFileUrl(path?: string) {
    if (!path) return "";
    if (path.startsWith("http")) return path;

    return `${API_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

function getInitials(name?: string) {
    return (name || "?")
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join("");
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
    const config = statusConfig[status] ?? statusConfig.pending;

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
    action?: ReactNode;
    children: ReactNode;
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
                {value !== undefined && value !== null && value !== ""
                    ? value
                    : "-"}
            </dd>
        </div>
    );
}

function FieldGrid({
    children,
    cols = 3,
}: {
    children: ReactNode;
    cols?: 2 | 3;
}) {
    return (
        <dl
            className={`grid min-w-0 grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 sm:gap-y-5 ${
                cols === 3 ? "lg:grid-cols-3" : ""
            }`}
        >
            {children}
        </dl>
    );
}

function SubSection({
    title,
    description,
    children,
}: {
    title: string;
    description?: string;
    children: ReactNode;
}) {
    return (
        <div className="border-t border-[#e1e6dc] pt-4 first:border-t-0 first:pt-0 sm:pt-5">
            <h3 className="text-sm font-semibold text-[#293d30]">{title}</h3>
            {description && (
                <p className="mt-1 text-xs text-[#667366]">{description}</p>
            )}
            <div className="mt-4 min-w-0">{children}</div>
        </div>
    );
}

function DocumentImage({
    title,
    image,
    isPublic = false,
}: {
    title: string;
    image?: string;
    isPublic?: boolean;
}) {
    const [imageUrl, setImageUrl] = useState("");
    const [imageError, setImageError] = useState(false);

    useEffect(() => {
        let cancelled = false;
        let objectUrl = "";

        async function loadImage() {
            if (!image) {
                setImageUrl("");
                setImageError(false);
                return;
            }

            try {
                setImageUrl("");
                setImageError(false);

                if (isPublic) {
                    const publicPath = image.replace(
                        "/dokumen-peserta/",
                        "/foto-peserta/"
                    );

                    if (!publicPath.includes("/foto-peserta/")) {
                        throw new Error("Path foto peserta tidak valid.");
                    }

                    if (!cancelled) {
                        setImageUrl(getFileUrl(publicPath));
                    }

                    return;
                }

                const token = localStorage.getItem("token_admin");

                if (!token) {
                    throw new Error("Token login tidak ditemukan.");
                }

                const response = await fetch(getFileUrl(image), {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                if (!response.ok) {
                    throw new Error("Gagal mengambil dokumen.");
                }

                const blob = await response.blob();
                objectUrl = URL.createObjectURL(blob);

                if (!cancelled) {
                    setImageUrl(objectUrl);
                } else {
                    URL.revokeObjectURL(objectUrl);
                }
            } catch (error) {
                console.error(`Gagal memuat ${title}:`, error);

                if (!cancelled) {
                    setImageError(true);
                }
            }
        }

        loadImage();

        return () => {
            cancelled = true;

            if (objectUrl) {
                URL.revokeObjectURL(objectUrl);
            }
        };
    }, [image, isPublic, title]);

    return (
        <figure className="min-w-0">
            {image && imageUrl && !imageError ? (
                <a
                    href={imageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-40 items-center justify-center overflow-hidden rounded-lg border border-[#e1e6dc] bg-[#edf3ea] p-2 transition hover:border-[#c9d6c6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#426448] sm:h-48"
                >
                    <img
                        src={imageUrl}
                        alt={title}
                        className="h-full w-full object-contain"
                    />
                </a>
            ) : (
                <div className="flex h-40 flex-col items-center justify-center rounded-lg border border-dashed border-[#c9d6c6] bg-[#edf3ea] sm:h-48">
                    <FileText
                        size={24}
                        strokeWidth={1.6}
                        className="mb-2 text-[#667366]"
                    />
                    <p className="text-xs text-[#667366]">
                        {!image
                            ? "Belum tersedia"
                            : imageError
                                ? "Gagal memuat"
                                : "Memuat..."}
                    </p>
                </div>
            )}

            <figcaption className="mt-2 break-words text-sm font-medium text-[#293d30]">
                {title}
            </figcaption>
        </figure>
    );
}

function LoadingSkeleton() {
    return (
        <div
            className="animate-pulse space-y-5 sm:space-y-6"
            aria-label="Memuat detail pendaftaran"
        >
            <div className="h-8 w-48 max-w-full rounded-lg bg-[#e1e6dc] sm:w-64" />
            <div className="h-24 rounded-xl bg-[#e1e6dc]" />
            <div className="h-40 rounded-xl bg-[#e1e6dc]" />
            <div className="h-72 rounded-xl bg-[#e1e6dc]" />
        </div>
    );
}

export default function RegistrationDetailPage() {
    const params = useParams();
    const router = useRouter();

    const id = Number(params.id);

    const [registration, setRegistration] =
        useState<RegistrationDetail | null>(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        async function loadDetail() {
            try {
                setLoading(true);
                setError("");

                const token = localStorage.getItem("token_admin");

                if (!token) {
                    throw new Error("Token login tidak ditemukan.");
                }

                const result = await getRegistrationById(id, token);

                if (active) {
                    setRegistration(result.data);
                }
            } catch (err) {
                if (active) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Gagal mengambil detail pendaftaran."
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        if (Number.isInteger(id) && id > 0) {
            loadDetail();
        } else {
            setError("ID pendaftaran tidak valid.");
            setLoading(false);
        }

        return () => {
            active = false;
        };
    }, [id]);

    const pembayaran = registration?.pembayaran?.[0];

    return (
        <AdminLayout title="Detail Pendaftaran">
            <div className="mx-auto w-full max-w-5xl space-y-5 pb-8 sm:space-y-6 sm:pb-10">
                {loading ? (
                    <LoadingSkeleton />
                ) : error ? (
                    <Card>
                        <p role="alert" className="font-semibold text-[#b3392f]">
                            Gagal memuat data
                        </p>

                        <p className="mt-2 break-words text-sm text-[#667366]">
                            {error}
                        </p>

                        <button
                            type="button"
                            onClick={() => router.refresh()}
                            className="mt-4 inline-flex w-full items-center justify-center rounded-lg bg-[#426448] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#526b53] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#426448] sm:w-auto"
                        >
                            Coba Lagi
                        </button>
                    </Card>
                ) : registration ? (
                    <>
                        <header className="min-w-0">
                            <button
                                type="button"
                                onClick={() => router.back()}
                                className="mb-3 inline-flex items-center gap-2 text-sm text-[#667366] transition hover:text-[#426448] sm:mb-4"
                            >
                                <ArrowLeft size={16} />
                                Kembali
                            </button>

                            <div className="flex min-w-0 flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                                <div className="min-w-0">
                                    <h1 className="text-xl font-semibold tracking-tight text-[#293d30] sm:text-2xl">
                                        Detail Pendaftaran
                                    </h1>

                                    <p className="mt-1 break-words text-xs text-[#667366] sm:text-sm">
                                        Kode{" "}
                                        <span className="font-medium text-[#293d30]">
                                            {registration.kode_pendaftaran}
                                        </span>
                                    </p>
                                </div>

                                <StatusBadge
                                    status={registration.status_pendaftaran}
                                />
                            </div>
                        </header>

                        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-[#e1e6dc] bg-[#e1e6dc] sm:grid-cols-2 lg:grid-cols-4">
                            <div className="min-w-0 bg-white p-4 sm:p-5">
                                <p className="text-xs text-[#667366]">Turnamen</p>
                                <p className="mt-1.5 break-words text-sm font-medium text-[#293d30]">
                                    {registration.turnamen_id?.nama || "-"}
                                </p>
                            </div>

                            <div className="min-w-0 bg-white p-4 sm:p-5">
                                <p className="text-xs text-[#667366]">Kategori</p>
                                <p className="mt-1.5 break-words text-sm font-medium text-[#293d30]">
                                    {registration.kelas_turnamen_id?.sektor || "-"} -{" "}
                                    {registration.kelas_turnamen_id?.kategori_usia || "-"}
                                </p>
                            </div>

                            <div className="min-w-0 bg-white p-4 sm:p-5">
                                <p className="text-xs text-[#667366]">
                                    Tanggal Pendaftaran
                                </p>
                                <p className="mt-1.5 break-words text-sm font-medium text-[#293d30]">
                                    {formatTanggal(registration.tanggal_daftar)}
                                </p>
                            </div>

                            <div className="min-w-0 bg-white p-4 sm:p-5">
                                <p className="text-xs text-[#667366]">Total Biaya</p>
                                <p className="mt-1 text-lg font-semibold tracking-tight text-[#426448] sm:text-xl">
                                    {formatRupiah(registration.total_biaya)}
                                </p>
                            </div>
                        </div>

                        <Card title="Jadwal dan Lokasi">
                            <FieldGrid>
                                <Field
                                    label="Tanggal Mulai"
                                    value={formatTanggal(
                                        registration.turnamen_id?.tanggal_mulai
                                    )}
                                />
                                <Field
                                    label="Tanggal Berakhir"
                                    value={formatTanggal(
                                        registration.turnamen_id?.tanggal_berakhir
                                    )}
                                />
                                <Field
                                    label="Venue"
                                    value={registration.turnamen_id?.venue}
                                />
                            </FieldGrid>
                        </Card>

                        {registration.peserta_pendaftaran.map((peserta) => (
                            <section
                                key={peserta.id}
                                className="min-w-0 rounded-xl border border-[#e1e6dc] bg-white"
                            >
                                <div className="flex min-w-0 items-center gap-3 border-b border-[#e1e6dc] px-4 py-4 sm:px-5">
                                    <div
                                        aria-hidden="true"
                                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e6efe5] text-sm font-semibold text-[#426448]"
                                    >
                                        {getInitials(peserta.nama_lengkap)}
                                    </div>

                                    <div className="min-w-0">
                                        <h2 className="break-words text-sm font-semibold text-[#293d30] sm:text-base">
                                            {peserta.nama_lengkap}
                                        </h2>
                                        <p className="text-xs text-[#667366] sm:text-sm">
                                            Pemain {peserta.urutan_pemain}
                                        </p>
                                    </div>
                                </div>

                                <div className="min-w-0 space-y-5 p-4 sm:space-y-6 sm:p-5">
                                    <SubSection title="Biodata">
                                        <FieldGrid>
                                            <Field
                                                label="Nama Lengkap"
                                                value={peserta.nama_lengkap}
                                            />
                                            <Field
                                                label="Nama Panggilan"
                                                value={peserta.nama_panggilan}
                                            />
                                            <Field
                                                label="Jenis Kelamin"
                                                value={
                                                    peserta.jenis_kelamin === "L"
                                                        ? "Laki-laki"
                                                        : peserta.jenis_kelamin === "P"
                                                            ? "Perempuan"
                                                            : "-"
                                                }
                                            />
                                            <Field
                                                label="Tempat Lahir"
                                                value={peserta.tempat_lahir}
                                            />
                                            <Field
                                                label="Tanggal Lahir"
                                                value={formatTanggal(
                                                    peserta.tanggal_lahir || ""
                                                )}
                                            />
                                            <Field label="NIK" value={peserta.nik} />
                                            <Field
                                                label="Nomor Telepon"
                                                value={peserta.nomor_tlp}
                                            />
                                            <Field
                                                label="Email"
                                                value={peserta.email}
                                            />
                                            <Field
                                                label="Pendidikan Terakhir"
                                                value={peserta.pendidikan_terakhir}
                                            />
                                            <Field
                                                label="Alamat"
                                                value={peserta.alamat}
                                            />
                                        </FieldGrid>
                                    </SubSection>

                                    <SubSection title="Klub dan Pelatih">
                                        <FieldGrid>
                                            <Field
                                                label="Nama Klub"
                                                value={peserta.nama_klub}
                                            />
                                            <Field
                                                label="Nama Pelatih"
                                                value={peserta.nama_pelatih}
                                            />
                                        </FieldGrid>
                                    </SubSection>

                                    <SubSection title="Orang Tua">
                                        <div className="grid min-w-0 grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
                                            <div className="min-w-0">
                                                <p className="mb-3 text-xs font-medium text-[#667366]">
                                                    Ayah
                                                </p>
                                                <FieldGrid cols={2}>
                                                    <Field
                                                        label="Nama"
                                                        value={peserta.nama_ayah}
                                                    />
                                                    <Field
                                                        label="Pekerjaan"
                                                        value={peserta.pekerjaan_ayah}
                                                    />
                                                    <Field
                                                        label="Nomor Telepon"
                                                        value={peserta.nomor_tlp_ayah}
                                                    />
                                                </FieldGrid>
                                            </div>

                                            <div className="min-w-0">
                                                <p className="mb-3 text-xs font-medium text-[#667366]">
                                                    Ibu
                                                </p>
                                                <FieldGrid cols={2}>
                                                    <Field
                                                        label="Nama"
                                                        value={peserta.nama_ibu}
                                                    />
                                                    <Field
                                                        label="Pekerjaan"
                                                        value={peserta.pekerjaan_ibu}
                                                    />
                                                    <Field
                                                        label="Nomor Telepon"
                                                        value={peserta.nomor_tlp_ibu}
                                                    />
                                                </FieldGrid>
                                            </div>
                                        </div>
                                    </SubSection>

                                    <SubSection title="Riwayat dan Prestasi">
                                        <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
                                            <div className="min-w-0">
                                                <p className="text-xs text-[#667366]">
                                                    Riwayat Pertandingan
                                                </p>
                                                <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-[#293d30]">
                                                    {peserta.riwayat_pertandingan || "-"}
                                                </p>
                                            </div>

                                            <div className="min-w-0">
                                                <p className="text-xs text-[#667366]">
                                                    Pencapaian Tertinggi
                                                </p>
                                                <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-[#293d30]">
                                                    {peserta.pencapaian_tertinggi || "-"}
                                                </p>
                                            </div>
                                        </div>
                                    </SubSection>

                                    <SubSection
                                        title="Dokumen"
                                        description="Klik gambar untuk melihat ukuran penuh."
                                    >
                                        <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                            <DocumentImage
                                                title="Foto Peserta"
                                                image={peserta.foto_peserta}
                                                isPublic
                                            />
                                            <DocumentImage
                                                title="Akta Kelahiran"
                                                image={peserta.foto_akte}
                                            />
                                            <DocumentImage
                                                title="Kartu Keluarga"
                                                image={peserta.foto_kk}
                                            />
                                        </div>
                                    </SubSection>
                                </div>
                            </section>
                        ))}

                        <Card
                            title="Pembayaran"
                            description="Detail transaksi dan bukti pembayaran."
                            action={
                                pembayaran ? (
                                    <StatusBadge
                                        status={pembayaran.status_pembayaran}
                                    />
                                ) : undefined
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
                                    </FieldGrid>

                                    <div className="w-full border-t border-[#e1e6dc] pt-5 sm:max-w-sm">
                                        <DocumentImage
                                            title="Bukti Pembayaran"
                                            image={pembayaran.bukti_pembayaran}
                                        />
                                    </div>
                                </div>
                            ) : (
                                <p className="py-6 text-center text-sm text-[#667366]">
                                    Belum ada data pembayaran.
                                </p>
                            )}
                        </Card>
                    </>
                ) : null}
            </div>
        </AdminLayout>
    );
}