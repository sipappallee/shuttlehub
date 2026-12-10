"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CalendarDays, ImagePlus, MapPin, Plus, Trash2, Trophy, UserRound } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";

type Kategori = {
    id: number;
    sektor: string;
    kategori_usia: string;
    harga: string;
    kapasitas: string;
};

type LapanganForm = {
    id: number;
    nama_lapangan: string;
};

const sektorOptions = [
    "Tunggal Putra",
    "Tunggal Putri",
    "Ganda Putra",
    "Ganda Putri",
    "Ganda Campuran",
];

const inputClass =
    "w-full min-w-0 rounded-lg border border-[#c9d6c6] bg-white px-3 py-2.5 text-sm text-[#293d30] outline-none transition placeholder:text-[#667366]/60 focus:border-[#426448] focus:ring-2 focus:ring-[#e6efe5]";

const labelClass =
    "mb-1.5 block text-xs font-medium text-[#293d30] sm:text-sm";

const cardClass =
    "rounded-xl border border-[#e1e6dc] bg-white p-4 sm:p-5";

const btnPrimary =
    "inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#426448] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#526b53] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#426448] disabled:cursor-not-allowed disabled:opacity-60";

const btnSecondary =
    "inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg border border-[#c9d6c6] bg-white px-4 py-2.5 text-sm font-medium text-[#426448] transition hover:bg-[#edf3ea]";

function Required() {
    return <span className="text-[#b3392f]">*</span>;
}

function CardHeader({
    icon: Icon,
    iconColor,
    title,
    description,
    action,
}: {
    icon?: LucideIcon;
    iconColor?: string;
    title: string;
    description: string;
    action?: ReactNode;
}) {
    return (
        <div className="mb-4 flex flex-col gap-3 sm:mb-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
                {Icon && (
                    <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg sm:h-10 sm:w-10 ${iconColor}`}
                    >
                        <Icon size={19} strokeWidth={1.8} />
                    </div>
                )}

                <div className="min-w-0">
                    <h2 className="text-sm font-semibold text-[#293d30] sm:text-base">
                        {title}
                    </h2>

                    <p className="mt-1 text-xs leading-relaxed text-[#667366] sm:text-sm">
                        {description}
                    </p>
                </div>
            </div>

            {action && (
                <div className="w-full sm:w-auto">
                    {action}
                </div>
            )}
        </div>
    );
}

export default function TurnamenForm() {
    const router = useRouter();

    const API_URL =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";

    const [kategori, setKategori] = useState<Kategori[]>([
        {
            id: 1,
            sektor: "Tunggal Putra",
            kategori_usia: "",
            harga: "",
            kapasitas: "",
        },
    ]);

    const [lapangan, setLapangan] = useState<LapanganForm[]>([
        {
            id: 1,
            nama_lapangan: "Lapangan 1",
        },
    ]);

    const [gambarPreview, setGambarPreview] = useState("");
    const [gambarFile, setGambarFile] = useState<File | null>(null);
    const [namaTurnamen, setNamaTurnamen] = useState("");
    const [slug, setSlug] = useState("");

    const [isSaving, setIsSaving] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const generateSlug = (value: string) => {
        return value
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9\s-]/g, "")
            .replace(/\s+/g, "-")
            .replace(/-+/g, "-");
    };

    const handleNamaChange = (value: string) => {
        setNamaTurnamen(value);
        setSlug(generateSlug(value));
    };

    const handleImageChange = (
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = event.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.type)) {
            setErrorMessage("Foto harus berformat JPG, PNG, atau WEBP.");
            event.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setErrorMessage("Ukuran foto maksimal 5 MB.");
            event.target.value = "";
            return;
        }

        setErrorMessage("");
        setGambarFile(file);
        setGambarPreview(URL.createObjectURL(file));
    };

    const tambahKategori = () => {
        setKategori((prev) => [
            ...prev,
            {
                id: Date.now(),
                sektor: "Tunggal Putra",
                kategori_usia: "",
                harga: "",
                kapasitas: "",
            },
        ]);
    };

    const hapusKategori = (id: number) => {
        setKategori((prev) =>
            prev.filter((item) => item.id !== id)
        );
    };

    const updateKategori = (
        id: number,
        field: keyof Kategori,
        value: string
    ) => {
        setKategori((prev) =>
            prev.map((item) =>
                item.id === id
                    ? { ...item, [field]: value }
                    : item
            )
        );
    };

    const tambahLapangan = () => {
        setLapangan((prev) => [
            ...prev,
            {
                id: Date.now(),
                nama_lapangan: `Lapangan ${prev.length + 1}`,
            },
        ]);
    };

    const hapusLapangan = (id: number) => {
        setLapangan((prev) =>
            prev.filter((item) => item.id !== id)
        );
    };

    const updateLapangan = (id: number, value: string) => {
        setLapangan((prev) =>
            prev.map((item) =>
                item.id === id
                    ? { ...item, nama_lapangan: value }
                    : item
            )
        );
    };

    const handleSubmit = async (
        event: React.FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        setErrorMessage("");
        setSuccessMessage("");

        const formData = new FormData(event.currentTarget);

        const dataTurnamen = {
            nama: namaTurnamen.trim(),
            slug: slug.trim(),
            tanggal_mulai: formData.get("tanggal_mulai"),
            tanggal_berakhir: formData.get("tanggal_berakhir"),
            venue: formData.get("venue"),
            alamat: formData.get("alamat"),
            tlp: formData.get("tlp"),
            email: formData.get("email"),
            start_regist: formData.get("start_regist"),
            end_regist: formData.get("end_regist"),
        };

        if (
            !dataTurnamen.nama ||
            !dataTurnamen.slug ||
            !dataTurnamen.tanggal_mulai ||
            !dataTurnamen.tanggal_berakhir ||
            !dataTurnamen.venue ||
            !dataTurnamen.start_regist ||
            !dataTurnamen.end_regist
        ) {
            setErrorMessage("Lengkapi semua informasi wajib turnamen.");
            return;
        }

        if (
            String(dataTurnamen.tanggal_berakhir) <
            String(dataTurnamen.tanggal_mulai)
        ) {
            setErrorMessage("Tanggal berakhir tidak boleh sebelum tanggal mulai.");
            return;
        }

        if (
            String(dataTurnamen.end_regist) <
            String(dataTurnamen.start_regist)
        ) {
            setErrorMessage(
                "Tanggal penutupan pendaftaran tidak boleh sebelum tanggal pembukaan."
            );
            return;
        }

        if (
            String(dataTurnamen.end_regist) >
            String(dataTurnamen.tanggal_mulai)
        ) {
            setErrorMessage(
                "Tanggal akhir pendaftaran tidak boleh melewati tanggal mulai turnamen."
            );
            return;
        }

        if (kategori.length === 0) {
            setErrorMessage("Tambahkan minimal satu kategori pertandingan.");
            return;
        }

        const kategoriValid = kategori.every(
            (item) =>
                item.sektor &&
                item.kategori_usia.trim() !== "" &&
                item.harga !== "" &&
                Number(item.harga) >= 0 &&
                item.kapasitas !== "" &&
                Number.isInteger(Number(item.kapasitas)) &&
                Number(item.kapasitas) >= 1
        );

        if (!kategoriValid) {
            setErrorMessage(
                "Pastikan semua kategori memiliki usia, harga, dan kapasitas yang valid."
            );
            return;
        }

        if (lapangan.length === 0) {
            setErrorMessage("Tambahkan minimal satu lapangan pertandingan.");
            return;
        }

        const namaLapangan = lapangan.map((item) =>
            item.nama_lapangan.trim().toLowerCase()
        );

        if (namaLapangan.some((nama) => !nama)) {
            setErrorMessage("Semua nama lapangan wajib diisi.");
            return;
        }

        if (new Set(namaLapangan).size !== namaLapangan.length) {
            setErrorMessage("Nama lapangan tidak boleh sama.");
            return;
        }

        const token = localStorage.getItem("token_admin");

        if (!token) {
            setErrorMessage("Token tidak ditemukan, silakan login kembali.");
            return;
        }

        setIsSaving(true);

        try {
            const responseTurnamen = await fetch(
                `${API_URL}/turnamen`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify(dataTurnamen),
                }
            );

            const resultTurnamen = await responseTurnamen.json();

            if (!responseTurnamen.ok) {
                throw new Error(
                    resultTurnamen.message || "Gagal menyimpan turnamen."
                );
            }

            const turnamenId = resultTurnamen.id;

            if (!turnamenId) {
                throw new Error(
                    "ID turnamen tidak ditemukan dari respons server."
                );
            }

            if (gambarFile) {
                const uploadData = new FormData();
                uploadData.append("gambar", gambarFile);

                const uploadResponse = await fetch(
                    `${API_URL}/turnamen/${turnamenId}/gambar/shuttlehub`,
                    {
                        method: "POST",
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                        body: uploadData,
                    }
                );

                const uploadResult =
                    await uploadResponse.json().catch(() => null);

                if (!uploadResponse.ok) {
                    throw new Error(
                        uploadResult?.message ||
                        "Gagal mengupload gambar turnamen."
                    );
                }
            }

            for (const item of kategori) {
                const responseKategori = await fetch(
                    `${API_URL}/turnamen/${turnamenId}/kelas-turnamen`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${token}`,
                        },
                        body: JSON.stringify({
                            sektor: item.sektor,
                            kategori_usia: item.kategori_usia.trim(),
                            harga: Number(item.harga),
                            kapasitas: Number(item.kapasitas),
                        }),
                    }
                );

                const resultKategori =
                    await responseKategori.json().catch(() => null);

                if (!responseKategori.ok) {
                    throw new Error(
                        resultKategori?.message ||
                        `Gagal menyimpan kategori ${item.sektor}.`
                    );
                }
            }

            for (const item of lapangan) {
                const responseLapangan = await fetch(
                    `${API_URL}/lapangan`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${token}`,
                        },
                        body: JSON.stringify({
                            turnamen_id: turnamenId,
                            nama_lapangan: item.nama_lapangan.trim(),
                            status: "aktif",
                        }),
                    }
                );

                const resultLapangan =
                    await responseLapangan.json().catch(() => null);

                if (!responseLapangan.ok) {
                    throw new Error(
                        resultLapangan?.message ||
                        `Gagal menyimpan ${item.nama_lapangan}.`
                    );
                }
            }

            setSuccessMessage("Turnamen berhasil disimpan!");

            router.push("/admin/turnamen");
            router.refresh();
        } catch (error) {
            console.error("Gagal menyimpan turnamen:", error);

            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Terjadi kesalahan saat menyimpan turnamen."
            );
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <AdminLayout title="Tambah Turnamen">
            <div className="mx-auto w-full max-w-5xl space-y-5 pb-8 sm:space-y-6 sm:pb-10">
                <header>
                    <Link
                        href="/admin/turnamen"
                        className="mb-3 inline-flex items-center gap-2 text-xs text-[#667366] transition hover:text-[#426448] sm:mb-4 sm:text-sm"
                    >
                        <ArrowLeft size={16} />
                        Kembali
                    </Link>

                    <h1 className="text-xl font-semibold tracking-tight text-[#293d30] sm:text-2xl">
                        Tambah Turnamen
                    </h1>

                    <p className="mt-1 text-xs text-[#667366] sm:text-sm">
                        Lengkapi informasi untuk membuat turnamen baru.
                    </p>
                </header>

                <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
                    <section className={cardClass}>
                        <CardHeader
                            icon={Trophy}
                            iconColor="bg-[#E6EFE5] text-[#426448]"
                            title="Informasi Turnamen"
                            description="Informasi dasar mengenai turnamen."
                        />

                        <div className="grid min-w-0 gap-4 sm:gap-5 md:grid-cols-2">
                            <div className="min-w-0 md:col-span-2">
                                <label className={labelClass}>
                                    Nama Turnamen <Required />
                                </label>

                                <input
                                    type="text"
                                    value={namaTurnamen}
                                    onChange={(e) =>
                                        handleNamaChange(e.target.value)
                                    }
                                    placeholder="Contoh: Jakarta Badminton Open 2026"
                                    className={inputClass}
                                />
                            </div>

                            <div className="min-w-0 md:col-span-2">
                                <label className={labelClass}>
                                    Gambar Turnamen
                                </label>

                                <label className="flex min-h-36 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-lg border border-dashed border-[#c9d6c6] bg-[#edf3ea] transition hover:border-[#426448] sm:min-h-44">
                                    {gambarPreview ? (
                                        <img
                                            src={gambarPreview}
                                            alt="Preview turnamen"
                                            className="h-44 w-full object-cover sm:h-56"
                                        />
                                    ) : (
                                        <div className="flex flex-col items-center px-3 py-7 text-center sm:py-8">
                                            <ImagePlus
                                                size={27}
                                                strokeWidth={1.8}
                                                className="mb-3 text-[#526b53]"
                                            />

                                            <p className="text-xs font-medium text-[#426448] sm:text-sm">
                                                Klik untuk memilih gambar
                                            </p>

                                            <p className="mt-1 text-[10px] text-[#667366] sm:text-xs">
                                                JPG, PNG, WEBP (maksimal 5 MB)
                                            </p>
                                        </div>
                                    )}

                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={handleImageChange}
                                        className="hidden"
                                    />
                                </label>

                                {gambarFile && (
                                    <p className="mt-2 break-all text-xs text-[#426448]">
                                        Gambar dipilih: {gambarFile.name}
                                    </p>
                                )}
                            </div>
                        </div>
                    </section>

                    <section className={cardClass}>
                        <CardHeader
                            icon={CalendarDays}
                            iconColor="bg-[#F3EBDD] text-[#92713B]"
                            title="Jadwal Turnamen"
                            description="Tentukan tanggal pelaksanaan turnamen."
                        />

                        <div className="grid min-w-0 gap-4 sm:gap-5 md:grid-cols-2">
                            <div className="min-w-0">
                                <label className={labelClass}>
                                    Tanggal Mulai <Required />
                                </label>

                                <input
                                    type="date"
                                    name="tanggal_mulai"
                                    required
                                    className={inputClass}
                                />
                            </div>

                            <div className="min-w-0">
                                <label className={labelClass}>
                                    Tanggal Berakhir <Required />
                                </label>

                                <input
                                    type="date"
                                    name="tanggal_berakhir"
                                    required
                                    className={inputClass}
                                />
                            </div>
                        </div>
                    </section>

                    <section className={cardClass}>
                        <CardHeader
                            icon={MapPin}
                            iconColor="bg-[#E8ECE5] text-[#526B53]"
                            title="Lokasi dan Kontak"
                            description="Informasi tempat dan kontak penyelenggara."
                        />

                        <div className="grid min-w-0 gap-4 sm:gap-5 md:grid-cols-2">
                            <div className="min-w-0 md:col-span-2">
                                <label className={labelClass}>
                                    Venue <Required />
                                </label>

                                <input
                                    type="text"
                                    name="venue"
                                    required
                                    placeholder="Nama gedung atau arena"
                                    className={inputClass}
                                />
                            </div>

                            <div className="min-w-0 md:col-span-2">
                                <label className={labelClass}>
                                    Alamat Lengkap
                                </label>

                                <textarea
                                    rows={3}
                                    name="alamat"
                                    placeholder="Masukkan alamat lengkap lokasi turnamen"
                                    className={inputClass}
                                />
                            </div>

                            <div className="min-w-0">
                                <label className={labelClass}>
                                    Nomor Telepon
                                </label>

                                <input
                                    type="tel"
                                    name="tlp"
                                    placeholder="08xxxxxxxxxx"
                                    className={inputClass}
                                />
                            </div>

                            <div className="min-w-0">
                                <label className={labelClass}>Email</label>

                                <input
                                    type="email"
                                    name="email"
                                    placeholder="email@example.com"
                                    className={inputClass}
                                />
                            </div>
                        </div>
                    </section>

                    <section className={cardClass}>
                        <CardHeader
                            icon={UserRound}
                            iconColor="bg-[#E6EFE5] text-[#426448]"
                            title="Periode Pendaftaran"
                            description="Atur waktu peserta dapat mendaftar."
                        />

                        <div className="grid min-w-0 gap-4 sm:gap-5 md:grid-cols-2">
                            <div className="min-w-0">
                                <label className={labelClass}>
                                    Pendaftaran Dibuka <Required />
                                </label>

                                <input
                                    type="date"
                                    name="start_regist"
                                    required
                                    className={inputClass}
                                />
                            </div>

                            <div className="min-w-0">
                                <label className={labelClass}>
                                    Pendaftaran Ditutup <Required />
                                </label>

                                <input
                                    type="date"
                                    name="end_regist"
                                    required
                                    className={inputClass}
                                />
                            </div>
                        </div>
                    </section>

                    <section className={cardClass}>
                        <CardHeader
                            title="Kategori Pertandingan"
                            description="Tambahkan kategori yang tersedia dalam turnamen."
                            action={
                                <button
                                    type="button"
                                    onClick={tambahKategori}
                                    className={btnPrimary}
                                >
                                    <Plus size={16} />
                                    Tambah Kategori
                                </button>
                            }
                        />

                        <div className="space-y-3 sm:space-y-4">
                            {kategori.map((item, index) => (
                                <div
                                    key={item.id}
                                    className="min-w-0 rounded-lg border border-[#e1e6dc] p-3 sm:p-4"
                                >
                                    <div className="mb-3 flex items-center justify-between gap-2 sm:mb-4">
                                        <h3 className="text-xs font-semibold text-[#293d30] sm:text-sm">
                                            Kategori {index + 1}
                                        </h3>

                                        {kategori.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    hapusKategori(item.id)
                                                }
                                                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-[#b3392f] transition hover:bg-[#fbeae8] sm:text-sm"
                                            >
                                                <Trash2 size={14} />
                                                Hapus
                                            </button>
                                        )}
                                    </div>

                                    <div className="grid min-w-0 gap-3 sm:gap-4 md:grid-cols-2">
                                        <div className="min-w-0">
                                            <label className={labelClass}>
                                                Sektor
                                            </label>

                                            <select
                                                value={item.sektor}
                                                onChange={(e) =>
                                                    updateKategori(
                                                        item.id,
                                                        "sektor",
                                                        e.target.value
                                                    )
                                                }
                                                className={inputClass}
                                            >
                                                {sektorOptions.map((sektor) => (
                                                    <option
                                                        key={sektor}
                                                        value={sektor}
                                                    >
                                                        {sektor}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="min-w-0">
                                            <label className={labelClass}>
                                                Kategori Usia
                                            </label>

                                            <input
                                                type="text"
                                                value={item.kategori_usia}
                                                onChange={(e) =>
                                                    updateKategori(
                                                        item.id,
                                                        "kategori_usia",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Contoh: U17, U19, Umum"
                                                className={inputClass}
                                            />
                                        </div>

                                        <div className="min-w-0">
                                            <label className={labelClass}>
                                                Harga Pendaftaran (Rp)
                                            </label>

                                            <input
                                                type="number"
                                                min="0"
                                                value={item.harga}
                                                onChange={(e) =>
                                                    updateKategori(
                                                        item.id,
                                                        "harga",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Contoh: 250000"
                                                className={inputClass}
                                            />
                                        </div>

                                        <div className="min-w-0">
                                            <label className={labelClass}>
                                                Kapasitas Peserta
                                            </label>

                                            <input
                                                type="number"
                                                min="1"
                                                step="1"
                                                value={item.kapasitas}
                                                onChange={(e) =>
                                                    updateKategori(
                                                        item.id,
                                                        "kapasitas",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Contoh: 32"
                                                className={inputClass}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className={cardClass}>
                        <CardHeader
                            title="Lapangan Pertandingan"
                            description="Tambahkan lapangan yang tersedia untuk turnamen."
                            action={
                                <button
                                    type="button"
                                    onClick={tambahLapangan}
                                    className={btnPrimary}
                                >
                                    <Plus size={16} />
                                    Tambah Lapangan
                                </button>
                            }
                        />

                        <div className="space-y-3 sm:space-y-4">
                            {lapangan.map((item, index) => (
                                <div
                                    key={item.id}
                                    className="flex min-w-0 items-end gap-2 rounded-lg border border-[#e1e6dc] p-3 sm:gap-3 sm:p-4"
                                >
                                    <div className="min-w-0 flex-1">
                                        <label className={labelClass}>
                                            Nama Lapangan {index + 1}
                                        </label>

                                        <input
                                            type="text"
                                            value={item.nama_lapangan}
                                            onChange={(e) =>
                                                updateLapangan(
                                                    item.id,
                                                    e.target.value
                                                )
                                            }
                                            placeholder={`Contoh: Lapangan ${index + 1}`}
                                            className={inputClass}
                                        />
                                    </div>

                                    {lapangan.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                hapusLapangan(item.id)
                                            }
                                            className="mb-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#b3392f]/30 text-[#b3392f] transition hover:bg-[#fbeae8]"
                                            title="Hapus lapangan"
                                            aria-label="Hapus lapangan"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </section>

                    {errorMessage && (
                        <div
                            role="alert"
                            className="break-words rounded-lg border border-[#b3392f]/30 bg-[#fbeae8] p-3 text-xs text-[#b3392f] sm:p-4 sm:text-sm"
                        >
                            {errorMessage}
                        </div>
                    )}

                    {successMessage && (
                        <div
                            role="status"
                            className="rounded-lg border border-[#c9d6c6] bg-[#e6efe5] p-3 text-xs text-[#426448] sm:p-4 sm:text-sm"
                        >
                            {successMessage}
                        </div>
                    )}

                    <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:justify-end sm:gap-3">
                        <Link
                            href="/admin/turnamen"
                            className={btnSecondary}
                        >
                            Batal
                        </Link>

                        <button
                            type="submit"
                            disabled={isSaving}
                            className={btnPrimary}
                        >
                            {isSaving ? "Menyimpan..." : "Simpan Turnamen"}
                        </button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}