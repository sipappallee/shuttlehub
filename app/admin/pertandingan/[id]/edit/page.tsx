"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
    ArrowLeft,
    CalendarDays,
    MapPin,
    Plus,
    Trash2,
    UserRound,
    Loader2,
    Clock3,
    Trophy,
} from "lucide-react";

import AdminLayout from "@/components/admin/AdminLayout";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";

type PeranWasit =
    | "wasit_utama"
    | "service_judge"
    | "hakim_garis";

type Peserta = {
    nama_lengkap?: string;
    nama_panggilan?: string;
    urutan_pemain?: number;
};

type PenugasanWasit = {
    id?: number;
    wasit_id: number;
    peran: PeranWasit;
};

type PenugasanForm = {
    wasit_id: number | "";
    peran: PeranWasit;
};

type Wasit = {
    id: number;
    name: string;
    status_akun: string;
};

type Lapangan = {
    id: number;
    nama_lapangan: string;
    status: string;
    turnamen_id: number | { id: number } | null;
};

type Pertandingan = {
    id: number;
    kelas_turnamen_id: {
        id: number;
        sektor: string;
        kategori_usia: string;
        turnamen_id: number;
    };
    lapangan_id: {
        id: number;
        nama_lapangan: string;
    } | null;
    turnamen: {
        id: number;
        nama: string;
        tanggal_mulai: string;
        tanggal_berakhir: string;
    } | null;
    peserta1_pendaftaran_id: number | null;
    peserta2_pendaftaran_id: number | null;
    peserta1: Peserta[];
    peserta2: Peserta[];
    babak: string;
    nomor_pertandingan: number;
    tanggal_pertandingan: string | number | null;
    waktu_pertandingan: string | null;
    status_pertandingan: string;
    penugasan_wasit: PenugasanWasit[];
};

function formatPeserta(peserta: Peserta[] = []) {
    if (!peserta.length) return "Menunggu lawan";

    return [...peserta]
        .sort(
            (a, b) =>
                (a.urutan_pemain ?? 0) -
                (b.urutan_pemain ?? 0)
        )
        .map(
            (item) =>
                item.nama_panggilan ||
                item.nama_lengkap ||
                "-"
        )
        .join(" & ");
}

function formatTanggalInput(value: string | number | null) {
    if (!value) return "";

    if (
        typeof value === "string" &&
        /^\d{4}-\d{2}-\d{2}/.test(value)
    ) {
        return value.slice(0, 10);
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function formatWaktuInput(value: string | null) {
    if (!value) return "";
    return value.slice(0, 5);
}

const inputStyle =
    "w-full min-w-0 rounded-lg border border-[#e1e6dc] bg-white px-3 py-3 text-sm text-[#344035] outline-none transition focus:border-[#6C9B73] focus:ring-2 focus:ring-[#6C9B73]/10 disabled:cursor-not-allowed disabled:bg-[#f5f7f4] disabled:text-gray-400 sm:px-3.5";

const labelStyle =
    "mb-2 block text-xs font-medium text-[#485449] sm:text-sm";

export default function EditPertandinganPage() {
    const params = useParams<{ id: string }>();
    const router = useRouter();

    const id = params.id;

    const [pertandingan, setPertandingan] =
        useState<Pertandingan | null>(null);

    const [daftarWasit, setDaftarWasit] = useState<Wasit[]>([]);
    const [daftarLapangan, setDaftarLapangan] = useState<Lapangan[]>([]);

    const [lapangan, setLapangan] = useState("");
    const [tanggal, setTanggal] = useState("");
    const [waktu, setWaktu] = useState("");

    const [penugasanWasit, setPenugasanWasit] = useState<
        PenugasanForm[]
    >([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const ambilData = async () => {
            try {
                const token = localStorage.getItem("token_admin");

                if (!token) {
                    throw new Error("Silakan login terlebih dahulu.");
                }

                const headers = {
                    Authorization: `Bearer ${token}`,
                };

                const [
                    resPertandingan,
                    resLapangan,
                    resWasit,
                ] = await Promise.all([
                    fetch(`${API_URL}/pertandingan`, {
                        headers,
                        cache: "no-store",
                    }),
                    fetch(`${API_URL}/lapangan`, {
                        headers,
                        cache: "no-store",
                    }),
                    fetch(`${API_URL}/users?role=wasit`, {
                        headers,
                        cache: "no-store",
                    }),
                ]);

                const dataPertandingan = await resPertandingan.json();
                const dataLapangan = await resLapangan.json();
                const dataWasit = await resWasit.json();

                if (!resPertandingan.ok) {
                    throw new Error(
                        dataPertandingan.message ||
                        "Gagal mengambil pertandingan."
                    );
                }

                if (!resLapangan.ok) {
                    throw new Error(
                        dataLapangan.message ||
                        "Gagal mengambil lapangan."
                    );
                }

                if (!resWasit.ok) {
                    throw new Error(
                        dataWasit.message ||
                        "Gagal mengambil akun wasit."
                    );
                }

                const semuaPertandingan =
                    dataPertandingan.data ?? dataPertandingan;

                const ditemukan = semuaPertandingan.find(
                    (item: Pertandingan) =>
                        Number(item.id) === Number(id)
                );

                if (!ditemukan) {
                    throw new Error("Pertandingan tidak ditemukan.");
                }

                const semuaLapangan = dataLapangan.data ?? [];

                const semuaWasit = Array.isArray(dataWasit)
                    ? dataWasit
                    : dataWasit.data ?? [];

                setPertandingan(ditemukan);
                setDaftarLapangan(semuaLapangan);
                setDaftarWasit(semuaWasit);

                setLapangan(
                    ditemukan.lapangan_id?.id?.toString() ?? ""
                );

                setTanggal(
                    formatTanggalInput(
                        ditemukan.tanggal_pertandingan
                    )
                );

                setWaktu(
                    formatWaktuInput(
                        ditemukan.waktu_pertandingan
                    )
                );

                setPenugasanWasit(
                    ditemukan.penugasan_wasit?.length
                        ? ditemukan.penugasan_wasit.map(
                              (item: PenugasanWasit) => ({
                                  wasit_id: Number(item.wasit_id),
                                  peran: item.peran,
                              })
                          )
                        : [
                              {
                                  wasit_id: "",
                                  peran: "wasit_utama",
                              },
                          ]
                );
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Terjadi kesalahan."
                );
            } finally {
                setLoading(false);
            }
        };

        ambilData();
    }, [id]);

    const tambahWasit = () => {
        setPenugasanWasit((prev) => [
            ...prev,
            {
                wasit_id: "",
                peran: "hakim_garis",
            },
        ]);
    };

    const hapusWasit = (index: number) => {
        setPenugasanWasit((prev) =>
            prev.filter((_, i) => i !== index)
        );
    };

    const ubahWasit = (
        index: number,
        field: keyof PenugasanForm,
        value: string | number
    ) => {
        setPenugasanWasit((prev) =>
            prev.map((item, i) =>
                i === index
                    ? { ...item, [field]: value }
                    : item
            )
        );
    };

    const handleSubmit = async (
        e: React.FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();

        if (!pertandingan) return;

        const mulai = pertandingan.turnamen?.tanggal_mulai;
        const selesai = pertandingan.turnamen?.tanggal_berakhir;

        if (tanggal && mulai && tanggal < mulai.slice(0, 10)) {
            alert(
                "Tanggal pertandingan tidak boleh sebelum turnamen dimulai."
            );
            return;
        }

        if (tanggal && selesai && tanggal > selesai.slice(0, 10)) {
            alert(
                "Tanggal pertandingan tidak boleh melewati tanggal turnamen berakhir."
            );
            return;
        }

        if (!lapangan) {
            alert("Pilih lapangan terlebih dahulu.");
            return;
        }

        const sedangBerlangsung =
            pertandingan.status_pertandingan === "berlangsung";

        if (!sedangBerlangsung) {
            const jumlahWasitUtama = penugasanWasit.filter(
                (item) => item.peran === "wasit_utama"
            ).length;

            if (jumlahWasitUtama !== 1) {
                alert("Harus ada tepat satu wasit utama.");
                return;
            }

            if (
                penugasanWasit.some(
                    (item) => item.wasit_id === ""
                )
            ) {
                alert("Pilih semua akun wasit terlebih dahulu.");
                return;
            }

            const wasitTerpilih = penugasanWasit.map(
                (item) => Number(item.wasit_id)
            );

            if (
                new Set(wasitTerpilih).size !==
                wasitTerpilih.length
            ) {
                alert(
                    "Satu wasit tidak boleh ditugaskan dua kali."
                );
                return;
            }

            const wasitNonaktif = penugasanWasit.some((item) => {
                const wasit = daftarWasit.find(
                    (w) => w.id === Number(item.wasit_id)
                );

                return !wasit || wasit.status_akun !== "aktif";
            });

            if (wasitNonaktif) {
                alert("Pastikan semua wasit yang dipilih aktif.");
                return;
            }
        }

        try {
            setSaving(true);

            const token = localStorage.getItem("token_admin");

            const body: Record<string, unknown> = {
                kelas_turnamen_id:
                    pertandingan.kelas_turnamen_id.id,

                lapangan_id: Number(lapangan),

                peserta1_pendaftaran_id:
                    pertandingan.peserta1_pendaftaran_id,

                peserta2_pendaftaran_id:
                    pertandingan.peserta2_pendaftaran_id,

                babak: pertandingan.babak,

                nomor_pertandingan:
                    pertandingan.nomor_pertandingan,

                tanggal_pertandingan: tanggal || null,
                waktu_pertandingan: waktu || null,

                status_pertandingan:
                    pertandingan.status_pertandingan,
            };

            if (!sedangBerlangsung) {
                body.penugasan_wasit =
                    penugasanWasit.map((item) => ({
                        wasit_id: Number(item.wasit_id),
                        peran: item.peran,
                    }));
            }

            const response = await fetch(
                `${API_URL}/pertandingan/${id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify(body),
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message ||
                    "Gagal menyimpan perubahan pertandingan."
                );
            }

            alert("Pengaturan pertandingan berhasil disimpan.");

            router.push("/admin/pertandingan");
            router.refresh();
        } catch (err) {
            alert(
                err instanceof Error
                    ? err.message
                    : "Terjadi kesalahan."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <AdminLayout title="Atur Lapangan & Wasit">
                <div className="flex min-h-[300px] items-center justify-center sm:min-h-[400px]">
                    <div className="flex items-center gap-3 text-xs text-[#667366] sm:text-sm">
                        <Loader2
                            className="animate-spin text-[#426448]"
                            size={20}
                        />
                        Mengambil data pertandingan...
                    </div>
                </div>
            </AdminLayout>
        );
    }

    if (error || !pertandingan) {
        return (
            <AdminLayout title="Atur Lapangan & Wasit">
                <div className="mx-auto w-full max-w-7xl rounded-xl border border-[#e1e6dc] bg-white p-5 text-center sm:p-8">
                    <p className="break-words text-sm font-medium text-red-600">
                        {error || "Pertandingan tidak ditemukan."}
                    </p>

                    <Link
                        href="/admin/pertandingan"
                        className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-[#344F3A] hover:underline sm:text-sm"
                    >
                        <ArrowLeft size={16} />
                        Kembali
                    </Link>
                </div>
            </AdminLayout>
        );
    }

    const sudahSelesai =
        pertandingan.status_pertandingan === "selesai";

    const sedangBerlangsung =
        pertandingan.status_pertandingan === "berlangsung";

    const turnamenId =
        pertandingan.kelas_turnamen_id.turnamen_id;

    const lapanganTersedia = daftarLapangan.filter((item) => {
        const idTurnamen =
            typeof item.turnamen_id === "object"
                ? item.turnamen_id?.id
                : item.turnamen_id;

        return (
            item.status === "aktif" &&
            Number(idTurnamen) === Number(turnamenId)
        );
    });

    return (
        <AdminLayout title="Atur Lapangan & Wasit">
            <div className="mx-auto w-full min-w-0 max-w-7xl space-y-5 pb-8 sm:space-y-7 sm:pb-10">
                <header className="min-w-0">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                        <div className="min-w-0">
                            <Link
                                href="/admin/pertandingan"
                                className="mb-3 inline-flex items-center gap-2 text-xs text-[#667366] transition hover:text-[#293d30] sm:mb-4 sm:text-sm"
                            >
                                <ArrowLeft size={16} />
                                Kembali
                            </Link>

                            <h1 className="text-xl font-semibold tracking-tight text-[#293d30] sm:text-2xl">
                                Atur Lapangan & Wasit
                            </h1>

                            <p className="mt-1 text-xs text-[#667366] sm:text-sm">
                                Atur jadwal dan petugas pertandingan.
                            </p>
                        </div>

                        <div className="flex w-fit items-center gap-2 rounded-lg border border-[#e1e6dc] bg-white px-3 py-2 sm:px-4 sm:py-2.5">
                            <Trophy
                                size={16}
                                className="shrink-0 text-[#426448]"
                            />

                            <span className="text-xs font-semibold text-[#344035] sm:text-sm">
                                Pertandingan{" "}
                                {String(
                                    pertandingan.nomor_pertandingan
                                ).padStart(2, "0")}
                            </span>
                        </div>
                    </div>
                </header>

                <section className="min-w-0 overflow-hidden rounded-xl border border-[#e1e6dc] bg-white">
                    <div className="border-b border-[#e1e6dc] px-4 py-4 sm:px-6">
                        <h2 className="text-sm font-semibold text-[#293d30] sm:text-base">
                            Informasi Pertandingan
                        </h2>

                        <p className="mt-1 text-[10px] text-[#667366] sm:text-xs">
                            Detail turnamen dan peserta yang bertanding.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 px-4 py-4 sm:grid-cols-2 sm:gap-5 sm:px-6 sm:py-5">
                        <div className="min-w-0">
                            <p className="text-[10px] text-[#899389] sm:text-xs">
                                Turnamen
                            </p>

                            <p className="mt-1.5 break-words text-xs font-medium text-[#344035] sm:text-sm">
                                {pertandingan.turnamen?.nama ?? "-"}
                            </p>
                        </div>

                        <div className="min-w-0">
                            <p className="text-[10px] text-[#899389] sm:text-xs">
                                Kelas Turnamen
                            </p>

                            <p className="mt-1.5 break-words text-xs font-medium text-[#344035] sm:text-sm">
                                {pertandingan.kelas_turnamen_id.sektor}{" "}
                                {pertandingan.kelas_turnamen_id.kategori_usia}
                            </p>
                        </div>

                        <div>
                            <p className="text-[10px] text-[#899389] sm:text-xs">
                                Babak
                            </p>

                            <p className="mt-1.5 text-xs font-medium text-[#344035] sm:text-sm">
                                {pertandingan.babak}
                            </p>
                        </div>

                        <div>
                            <p className="text-[10px] text-[#899389] sm:text-xs">
                                Status
                            </p>

                            <span className="mt-1.5 inline-flex rounded-md bg-[#edf3ea] px-2.5 py-1 text-[10px] font-medium capitalize text-[#426448] sm:text-xs">
                                {pertandingan.status_pertandingan.replace(
                                    "_",
                                    " "
                                )}
                            </span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 border-t border-[#e1e6dc] bg-[#fafbf9] px-4 py-4 sm:grid-cols-2 sm:px-6">
                        <div className="min-w-0 rounded-lg bg-white p-3.5 sm:p-4">
                            <p className="mb-2 text-[10px] text-[#899389] sm:text-xs">
                                Peserta 1
                            </p>

                            <p className="break-words text-xs font-semibold text-[#344035] sm:text-sm">
                                {formatPeserta(pertandingan.peserta1)}
                            </p>
                        </div>

                        <div className="min-w-0 rounded-lg bg-white p-3.5 sm:p-4">
                            <p className="mb-2 text-[10px] text-[#899389] sm:text-xs">
                                Peserta 2
                            </p>

                            <p className="break-words text-xs font-semibold text-[#344035] sm:text-sm">
                                {formatPeserta(pertandingan.peserta2)}
                            </p>
                        </div>
                    </div>
                </section>

                {sudahSelesai && (
                    <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-3 text-xs text-amber-800 sm:px-4 sm:py-3.5 sm:text-sm">
                        <span className="shrink-0 font-semibold">
                            Info
                        </span>

                        <p>
                            Pertandingan sudah selesai. Pengaturan tidak dapat diubah.
                        </p>
                    </div>
                )}

                {sedangBerlangsung && (
                    <div className="flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50 px-3 py-3 text-xs text-blue-800 sm:px-4 sm:py-3.5 sm:text-sm">
                        <span className="shrink-0 font-semibold">
                            Info
                        </span>

                        <p>
                            Pertandingan sedang berlangsung. Lapangan dan jadwal masih dapat diatur, tetapi penugasan wasit tidak dapat diubah.
                        </p>
                    </div>
                )}

                <form
                    onSubmit={handleSubmit}
                    className="min-w-0 overflow-hidden rounded-xl border border-[#e1e6dc] bg-white"
                >
                    <section className="space-y-4 p-4 sm:space-y-5 sm:p-6">
                        <div>
                            <h2 className="text-sm font-semibold text-[#293d30] sm:text-base">
                                Jadwal dan Lapangan
                            </h2>

                            <p className="mt-1 text-[10px] text-[#667366] sm:text-xs">
                                Tentukan lokasi dan waktu pertandingan.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
                            <div className="min-w-0">
                                <label className={labelStyle}>
                                    <MapPin
                                        size={14}
                                        className="mr-1.5 inline"
                                    />
                                    Lapangan
                                </label>

                                <select
                                    required
                                    disabled={sudahSelesai}
                                    value={lapangan}
                                    onChange={(e) =>
                                        setLapangan(e.target.value)
                                    }
                                    className={inputStyle}
                                >
                                    <option value="">
                                        Pilih lapangan
                                    </option>

                                    {lapanganTersedia.map((item) => (
                                        <option
                                            key={item.id}
                                            value={item.id}
                                        >
                                            {item.nama_lapangan}
                                        </option>
                                    ))}
                                </select>

                                {lapanganTersedia.length === 0 && (
                                    <p className="mt-2 text-[10px] text-red-500 sm:text-xs">
                                        Belum ada lapangan aktif untuk turnamen ini.
                                    </p>
                                )}
                            </div>

                            <div className="min-w-0">
                                <label className={labelStyle}>
                                    <CalendarDays
                                        size={14}
                                        className="mr-1.5 inline"
                                    />
                                    Tanggal
                                </label>

                                <input
                                    type="date"
                                    value={tanggal}
                                    disabled={sudahSelesai}
                                    onChange={(e) =>
                                        setTanggal(e.target.value)
                                    }
                                    className={inputStyle}
                                />
                            </div>

                            <div className="min-w-0">
                                <label className={labelStyle}>
                                    <Clock3
                                        size={14}
                                        className="mr-1.5 inline"
                                    />
                                    Waktu
                                </label>

                                <input
                                    type="time"
                                    value={waktu}
                                    disabled={sudahSelesai}
                                    onChange={(e) =>
                                        setWaktu(e.target.value)
                                    }
                                    className={inputStyle}
                                />
                            </div>
                        </div>
                    </section>

                    <div className="border-t border-[#e1e6dc]" />
                    <section className="space-y-4 p-4 sm:space-y-5 sm:p-6">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h2 className="text-sm font-semibold text-[#293d30] sm:text-base">
                                    Penugasan Wasit
                                </h2>

                                <p className="mt-1 text-[10px] text-[#667366] sm:text-xs">
                                    Tentukan wasit yang bertugas dalam pertandingan.
                                </p>
                            </div>

                            {!sedangBerlangsung && !sudahSelesai && (
                                <button
                                    type="button"
                                    onClick={tambahWasit}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#c9d6c6] bg-white px-3.5 py-2.5 text-xs font-medium text-[#344F3A] transition hover:bg-[#f3f6f1] sm:w-auto sm:text-sm"
                                >
                                    <Plus size={16} />
                                    Tambah Wasit
                                </button>
                            )}
                        </div>

                        {penugasanWasit.length === 0 ? (
                            <div className="rounded-lg border border-dashed border-[#dce3d9] bg-[#fafbf9] px-4 py-8 text-center">
                                <UserRound
                                    size={22}
                                    className="mx-auto mb-2 text-[#899389]"
                                />

                                <p className="text-xs text-[#667366] sm:text-sm">
                                    Belum ada penugasan wasit.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {penugasanWasit.map((item, index) => (
                                    <div
                                        key={index}
                                        className="grid grid-cols-1 items-end gap-3 rounded-lg border border-[#e1e6dc] bg-white p-3.5 sm:gap-4 sm:p-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
                                    >
                                        <div className="min-w-0">
                                            <label className={labelStyle}>
                                                <UserRound
                                                    size={14}
                                                    className="mr-1.5 inline"
                                                />
                                                Akun Wasit
                                            </label>

                                            <select
                                                required={!sedangBerlangsung}
                                                disabled={
                                                    sedangBerlangsung ||
                                                    sudahSelesai
                                                }
                                                value={item.wasit_id}
                                                onChange={(e) =>
                                                    ubahWasit(
                                                        index,
                                                        "wasit_id",
                                                        e.target.value === ""
                                                            ? ""
                                                            : Number(
                                                                  e.target.value
                                                              )
                                                    )
                                                }
                                                className={inputStyle}
                                            >
                                                <option value="">
                                                    Pilih wasit
                                                </option>

                                                {daftarWasit.map((wasit) => (
                                                    <option
                                                        key={wasit.id}
                                                        value={wasit.id}
                                                        disabled={
                                                            wasit.status_akun !==
                                                                "aktif" ||
                                                            penugasanWasit.some(
                                                                (p, i) =>
                                                                    i !== index &&
                                                                    p.wasit_id ===
                                                                        wasit.id
                                                            )
                                                        }
                                                    >
                                                        {wasit.name}
                                                        {wasit.status_akun !==
                                                        "aktif"
                                                            ? " (Nonaktif)"
                                                            : ""}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="min-w-0">
                                            <label className={labelStyle}>
                                                Peran
                                            </label>

                                            <select
                                                value={item.peran}
                                                disabled={
                                                    sedangBerlangsung ||
                                                    sudahSelesai
                                                }
                                                onChange={(e) =>
                                                    ubahWasit(
                                                        index,
                                                        "peran",
                                                        e.target.value
                                                    )
                                                }
                                                className={inputStyle}
                                            >
                                                <option value="wasit_utama">
                                                    Wasit Utama
                                                </option>

                                                <option value="service_judge">
                                                    Service Judge
                                                </option>

                                                <option value="hakim_garis">
                                                    Hakim Garis
                                                </option>
                                            </select>
                                        </div>

                                        {!sedangBerlangsung &&
                                            !sudahSelesai && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        hapusWasit(index)
                                                    }
                                                    disabled={
                                                        penugasanWasit.length ===
                                                        1
                                                    }
                                                    className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#f0d6d6] px-3 text-xs font-medium text-[#bd5555] transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40 md:w-11"
                                                    title="Hapus wasit"
                                                >
                                                    <Trash2 size={17} />
                                                    <span className="md:hidden">
                                                        Hapus Wasit
                                                    </span>
                                                </button>
                                            )}
                                    </div>
                                ))}
                            </div>
                        )}

                        {!sedangBerlangsung && !sudahSelesai && (
                            <p className="text-[10px] leading-relaxed text-[#899389] sm:text-xs">
                                Setiap pertandingan wajib memiliki tepat satu wasit utama.
                                Satu wasit hanya boleh memiliki satu tugas dalam pertandingan yang sama.
                            </p>
                        )}

                        {sedangBerlangsung && (
                            <p className="text-[10px] text-[#899389] sm:text-xs">
                                Penugasan wasit dikunci selama pertandingan berlangsung.
                            </p>
                        )}
                    </section>

                    {!sudahSelesai && (
                        <div className="flex flex-col-reverse gap-3 border-t border-[#e1e6dc] bg-[#fafbf9] px-4 py-4 sm:flex-row sm:justify-end sm:px-6">
                            <button
                                type="submit"
                                disabled={saving}
                                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#344035] px-5 py-3 text-xs font-medium text-white transition hover:bg-[#26352a] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:py-2.5 sm:text-sm"
                            >
                                {saving && (
                                    <Loader2
                                        size={16}
                                        className="animate-spin"
                                    />
                                )}

                                {saving
                                    ? "Menyimpan..."
                                    : "Simpan Perubahan"}
                            </button>
                        </div>
                    )}
                </form>
            </div>
        </AdminLayout>
    );
}