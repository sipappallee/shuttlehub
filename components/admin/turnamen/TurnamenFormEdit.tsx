"use client";

import { useEffect, useState, FormEvent } from "react";
import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CalendarDays, ImagePlus, LoaderCircle, MapPin, Save, Trophy, Plus, Trash2 } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { getTournamentById, updateTournament, updateKelasTurnamen, TurnamenApi, KelasTurnamenApi } from "@/lib/turnamen-api";

type FormData = {
    nama: string;
    slug: string;
    tanggal_mulai: string;
    tanggal_berakhir: string;
    start_regist: string;
    end_regist: string;
    venue: string;
    alamat: string;
    tlp: string;
    email: string;
    dibatalkan: boolean;
};

type KelasForm = {
    id: number | null;
    sektor: KelasTurnamenApi["sektor"];
    kategori_usia: string;
    harga: string;
    kapasitas: string;
};

type LapanganForm = {
    id: number | null;
    nama_lapangan: string;
};

type LapanganApi = {
    id: number;
    turnamen_id: number | { id: number } | null;
    nama_lapangan: string;
};

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";

const initialForm: FormData = {
    nama: "",
    slug: "",
    tanggal_mulai: "",
    tanggal_berakhir: "",
    start_regist: "",
    end_regist: "",
    venue: "",
    alamat: "",
    tlp: "",
    email: "",
    dibatalkan: false,
};

const EMPTY_LAPANGAN: LapanganApi[] = [];

type Props = { id: number };

const inputClass =
    "w-full min-w-0 rounded-lg border border-[#c9d6c6] bg-white px-3 py-2.5 text-sm text-[#293d30] outline-none transition " +
    "placeholder:text-[#667366]/60 focus:border-[#426448] focus:ring-2 focus:ring-[#e6efe5]";

const labelClass =
    "mb-1.5 block text-sm font-medium text-[#293d30]";

const cardClass =
    "rounded-xl border border-[#e1e6dc] bg-white p-4 sm:p-5";

const btnPrimary =
    "inline-flex items-center justify-center gap-2 rounded-lg bg-[#426448] px-4 py-2.5 text-sm font-medium text-white transition " +
    "hover:bg-[#526b53] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#426448] " +
    "disabled:cursor-not-allowed disabled:opacity-60";

const btnSecondary =
    "inline-flex items-center justify-center gap-2 rounded-lg border border-[#c9d6c6] bg-white px-4 py-2.5 text-sm font-medium text-[#426448] transition " +
    "hover:bg-[#edf3ea] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#426448]";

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
        <div className="mb-5 flex flex-col items-stretch gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
                {Icon && (
                    <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${iconColor}`}
                    >
                        <Icon size={20} strokeWidth={1.8} />
                    </div>
                )}

                <div className="min-w-0">
                    <h2 className="text-base font-semibold text-[#293d30]">
                        {title}
                    </h2>
                    <p className="mt-1 text-sm text-[#667366]">
                        {description}
                    </p>
                </div>
            </div>

            {action && (
                <div className="w-full sm:w-auto sm:shrink-0">
                    {action}
                </div>
            )}
        </div>
    );
}

export default function TurnamenFormEdit({ id }: Props) {
    const router = useRouter();
    const queryClient = useQueryClient();

    const [form, setForm] = useState<FormData>(initialForm);
    const [kelas, setKelas] = useState<KelasForm[]>([]);
    const [kelasAwal, setKelasAwal] = useState<number[]>([]);
    const [lapangan, setLapangan] = useState<LapanganForm[]>([]);
    const [lapanganAwal, setLapanganAwal] = useState<number[]>([]);
    const [gambarFile, setGambarFile] = useState<File | null>(null);
    const [gambarPreview, setGambarPreview] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    const {
        data: tournament,
        isLoading,
        isError,
    } = useQuery<TurnamenApi>({
        queryKey: ["turnamen", id],
        queryFn: () => getTournamentById(id),
        enabled: Number.isInteger(id) && id > 0,
    });

    const {
        data: daftarLapangan = EMPTY_LAPANGAN,
        isLoading: lapanganLoading,
        isError: lapanganError,
    } = useQuery<LapanganApi[]>({
        queryKey: ["lapangan", id],
        enabled: !!tournament,
        queryFn: async () => {
            const token = localStorage.getItem("token_admin");

            if (!token) {
                throw new Error("Token login tidak ditemukan.");
            }

            const res = await fetch(`${API_URL}/lapangan`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                cache: "no-store",
            });

            const result = await res.json().catch(() => null);

            if (!res.ok) {
                throw new Error(
                    result?.message || "Gagal mengambil lapangan."
                );
            }

            return (result.data || []).filter(
                (item: LapanganApi) => {
                    const turnamenId =
                        typeof item.turnamen_id === "object"
                            ? item.turnamen_id?.id
                            : item.turnamen_id;

                    return Number(turnamenId) === Number(id);
                }
            );
        },
    });

    useEffect(() => {
        if (!tournament) return;

        setForm({
            nama: tournament.nama || "",
            slug: tournament.slug || "",
            tanggal_mulai:
                tournament.tanggal_mulai?.slice(0, 10) || "",
            tanggal_berakhir:
                tournament.tanggal_berakhir?.slice(0, 10) || "",
            start_regist:
                tournament.start_regist?.slice(0, 10) || "",
            end_regist:
                tournament.end_regist?.slice(0, 10) || "",
            venue: tournament.venue || "",
            alamat: tournament.alamat || "",
            tlp: tournament.tlp || "",
            email: tournament.email || "",
            dibatalkan: tournament.status === "dibatalkan",
        });

        const data = tournament.kelas_turnamen || [];

        setKelas(
            data.map((item) => ({
                id: item.id,
                sektor: item.sektor,
                kategori_usia: item.kategori_usia,
                harga: String(item.harga),
                kapasitas: String(item.kapasitas),
            }))
        );

        setKelasAwal(data.map((item) => item.id));
    }, [tournament]);

    useEffect(() => {
        setLapangan(
            daftarLapangan.map((item) => ({
                id: item.id,
                nama_lapangan: item.nama_lapangan,
            }))
        );

        setLapanganAwal(daftarLapangan.map((item) => item.id));
    }, [daftarLapangan]);

    const mutation = useMutation({
        mutationFn: async () => {
            const token = localStorage.getItem("token_admin");

            if (!token) {
                throw new Error("Token login tidak ditemukan.");
            }

            const headers = {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            };

            const request = async (
                url: string,
                method: string,
                body?: unknown
            ) => {
                const res = await fetch(`${API_URL}${url}`, {
                    method,
                    headers,
                    ...(body
                        ? { body: JSON.stringify(body) }
                        : {}),
                });

                const data = await res.json().catch(() => null);

                if (!res.ok) {
                    throw new Error(
                        data?.message || "Gagal menyimpan data."
                    );
                }

                return data;
            };

            const result = await updateTournament(id, {
                ...form,
                alamat: form.alamat || null,
                tlp: form.tlp || null,
                email: form.email || null,
                ...(form.dibatalkan
                    ? { status: "dibatalkan" as const }
                    : {}),
            });

            if (gambarFile) {
                const data = new FormData();
                data.append("gambar", gambarFile);

                const res = await fetch(
                    `${API_URL}/turnamen/${id}/gambar/shuttlehub`,
                    {
                        method: "POST",
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                        body: data,
                    }
                );

                const upload = await res.json().catch(() => null);

                if (!res.ok) {
                    throw new Error(
                        upload?.message || "Gagal upload gambar."
                    );
                }
            }

            for (const kelasId of kelasAwal.filter(
                (oldId) =>
                    !kelas.some((item) => item.id === oldId)
            )) {
                await request(
                    `/turnamen/${id}/kelas-turnamen/${kelasId}`,
                    "DELETE"
                );
            }

            for (const item of kelas) {
                const payload = {
                    sektor: item.sektor,
                    kategori_usia: item.kategori_usia.trim(),
                    harga: Number(item.harga),
                    kapasitas: Number(item.kapasitas),
                };

                if (item.id !== null) {
                    await updateKelasTurnamen(
                        id,
                        item.id,
                        payload
                    );
                } else {
                    await request(
                        `/turnamen/${id}/kelas-turnamen`,
                        "POST",
                        payload
                    );
                }
            }

            for (const lapanganId of lapanganAwal.filter(
                (oldId) =>
                    !lapangan.some((item) => item.id === oldId)
            )) {
                await request(
                    `/lapangan/${lapanganId}`,
                    "DELETE"
                );
            }

            for (const item of lapangan) {
                if (item.id !== null) {
                    await request(
                        `/lapangan/${item.id}`,
                        "PATCH",
                        {
                            nama_lapangan:
                                item.nama_lapangan.trim(),
                        }
                    );
                } else {
                    await request("/lapangan", "POST", {
                        turnamen_id: id,
                        nama_lapangan:
                            item.nama_lapangan.trim(),
                        status: "aktif",
                    });
                }
            }

            return result;
        },

        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ["turnamen"],
            });

            await queryClient.invalidateQueries({
                queryKey: ["turnamen", id],
            });

            await queryClient.invalidateQueries({
                queryKey: ["lapangan", id],
            });

            router.push("/admin/turnamen");
        },

        onError: (error: Error) => {
            setErrorMessage(error.message);
        },
    });

    const tambahKategori = () => {
        setKelas((prev) => [
            ...prev,
            {
                id: null,
                sektor: "Tunggal Putra",
                kategori_usia: "",
                harga: "",
                kapasitas: "",
            },
        ]);
    };

    const tambahLapangan = () => {
        setLapangan((prev) => [
            ...prev,
            {
                id: null,
                nama_lapangan: `Lapangan ${prev.length + 1}`,
            },
        ]);
    };

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErrorMessage("");

        if (
            form.start_regist > form.end_regist ||
            form.tanggal_mulai > form.tanggal_berakhir
        ) {
            return setErrorMessage(
                "Periksa kembali rentang tanggal."
            );
        }

        if (form.end_regist > form.tanggal_mulai) {
            return setErrorMessage(
                "Tanggal akhir pendaftaran tidak boleh melewati tanggal mulai turnamen."
            );
        }

        if (!kelas.length) {
            return setErrorMessage(
                "Minimal harus ada satu kategori."
            );
        }

        for (const item of kelas) {
            if (!item.sektor || !item.kategori_usia.trim()) {
                return setErrorMessage(
                    "Sektor dan kategori usia wajib diisi."
                );
            }

            if (
                item.harga === "" ||
                Number(item.harga) < 0
            ) {
                return setErrorMessage(
                    "Harga kategori tidak boleh kosong atau negatif."
                );
            }

            if (
                item.kapasitas === "" ||
                !Number.isInteger(Number(item.kapasitas)) ||
                Number(item.kapasitas) < 1
            ) {
                return setErrorMessage(
                    "Kapasitas harus bilangan bulat minimal 1."
                );
            }
        }

        if (!lapangan.length) {
            return setErrorMessage(
                "Minimal harus ada satu lapangan."
            );
        }

        if (
            lapangan.some(
                (item) => !item.nama_lapangan.trim()
            )
        ) {
            return setErrorMessage(
                "Nama lapangan wajib diisi."
            );
        }

        const namaLapangan = lapangan.map((item) =>
            item.nama_lapangan.trim().toLowerCase()
        );

        if (
            new Set(namaLapangan).size !==
            namaLapangan.length
        ) {
            return setErrorMessage(
                "Nama lapangan tidak boleh sama."
            );
        }

        mutation.mutate();
    };

    const handleImageChange = (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = e.target.files?.[0];

        if (!file) return;

        if (
            !["image/jpeg", "image/png", "image/webp"].includes(
                file.type
            )
        ) {
            e.target.value = "";
            return setErrorMessage(
                "Foto harus JPG, PNG, atau WEBP."
            );
        }

        if (file.size > 5 * 1024 * 1024) {
            e.target.value = "";
            return setErrorMessage(
                "Ukuran foto maksimal 5 MB."
            );
        }

        setErrorMessage("");
        setGambarFile(file);
        setGambarPreview(URL.createObjectURL(file));
    };

    const gambarUrl = tournament?.gambar
        ? tournament.gambar.startsWith("http")
            ? tournament.gambar
            : `${API_URL}${tournament.gambar}`
        : null;

    const dateFields = [
        ["start_regist", "Pendaftaran Dibuka"],
        ["end_regist", "Pendaftaran Ditutup"],
        ["tanggal_mulai", "Tanggal Mulai Turnamen"],
        ["tanggal_berakhir", "Tanggal Selesai Turnamen"],
    ] as const;

    if (isLoading) {
        return (
            <AdminLayout title="Edit Turnamen">
                <div className="flex min-h-[300px] items-center justify-center text-sm text-[#667366] sm:min-h-[400px]">
                    Memuat Edit Turnamen...
                </div>
            </AdminLayout>
        );
    }

    if (isError || !tournament) {
        return (
            <AdminLayout title="Edit Turnamen">
                <div className={cardClass}>
                    <p
                        role="alert"
                        className="text-sm text-[#b3392f]"
                    >
                        Gagal mengambil data turnamen.
                    </p>

                    <button
                        type="button"
                        onClick={() => router.back()}
                        className={`${btnSecondary} mt-4 w-full sm:w-auto`}
                    >
                        Kembali
                    </button>
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout title="Edit Turnamen">
            <div className="mx-auto w-full max-w-5xl space-y-5 pb-8 sm:space-y-8 sm:pb-10">
                <header>
                    <button
                        type="button"
                        onClick={() => router.back()}
                        className="mb-4 inline-flex items-center gap-2 text-sm text-[#667366] transition hover:text-[#426448]"
                    >
                        <ArrowLeft size={16} />
                        Kembali
                    </button>

                    <h1 className="text-xl font-semibold tracking-tight text-[#293d30] sm:text-2xl">
                        Edit Turnamen
                    </h1>

                    <p className="mt-1 text-sm text-[#667366]">
                        Perbarui informasi dan jadwal turnamen.
                    </p>
                </header>

                <form
                    onSubmit={handleSubmit}
                    className="min-w-0 space-y-4 sm:space-y-6"
                >
                    <section className={cardClass}>
                        <CardHeader
                            icon={Trophy}
                            iconColor="bg-[#E6EFE5] text-[#426448]"
                            title="Informasi Turnamen"
                            description="Informasi utama mengenai turnamen."
                        />

                        <div className="grid min-w-0 gap-4 sm:gap-5 md:grid-cols-2">
                            {[
                                ["nama", "Nama Turnamen"],
                                ["slug", "Slug"],
                                ["venue", "Venue"],
                            ].map(([name, label]) => (
                                <div
                                    key={name}
                                    className="min-w-0 md:col-span-2"
                                >
                                    <label className={labelClass}>
                                        {label}
                                    </label>

                                    <input
                                        name={name}
                                        value={
                                            form[name as keyof FormData] as string
                                        }
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                [name]: e.target.value,
                                            })
                                        }
                                        required
                                        className={inputClass}
                                    />
                                </div>
                            ))}

                            <div className="min-w-0 md:col-span-2">
                                <label className={labelClass}>
                                    Gambar Turnamen
                                </label>

                                <label className="flex min-h-40 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-lg border border-dashed border-[#c9d6c6] bg-[#edf3ea] transition hover:border-[#426448] sm:min-h-44">
                                    {gambarPreview || gambarUrl ? (
                                        <img
                                            src={
                                                gambarPreview ||
                                                gambarUrl ||
                                                ""
                                            }
                                            alt="Preview gambar turnamen"
                                            className="h-48 w-full object-cover sm:h-56"
                                        />
                                    ) : (
                                        <div className="px-3 py-8 text-center">
                                            <ImagePlus
                                                size={28}
                                                strokeWidth={1.8}
                                                className="mx-auto mb-3 text-[#526b53]"
                                            />

                                            <p className="text-sm font-medium text-[#426448]">
                                                Klik untuk memilih gambar
                                            </p>

                                            <p className="mt-1 text-xs text-[#667366]">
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
                                        {gambarFile.name}
                                    </p>
                                )}
                            </div>

                            <div className="min-w-0 md:col-span-2">
                                <label className={labelClass}>
                                    Alamat
                                </label>

                                <textarea
                                    name="alamat"
                                    value={form.alamat}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            alamat: e.target.value,
                                        })
                                    }
                                    rows={3}
                                    className={inputClass}
                                />
                            </div>
                        </div>
                    </section>

                    <section className={cardClass}>
                        <CardHeader
                            icon={CalendarDays}
                            iconColor="bg-[#F3EBDD] text-[#92713B]"
                            title="Jadwal Turnamen"
                            description="Atur periode pendaftaran dan pelaksanaan."
                        />

                        <div className="grid min-w-0 gap-4 sm:gap-5 md:grid-cols-2">
                            {dateFields.map(([name, label]) => (
                                <div key={name} className="min-w-0">
                                    <label className={labelClass}>
                                        {label}
                                    </label>

                                    <input
                                        type="date"
                                        name={name}
                                        value={form[name]}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                [name]: e.target.value,
                                            })
                                        }
                                        required
                                        className={inputClass}
                                    />
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className={cardClass}>
                        <CardHeader
                            icon={MapPin}
                            iconColor="bg-[#E8ECE5] text-[#526B53]"
                            title="Lokasi dan Kontak"
                            description="Informasi kontak penyelenggara turnamen."
                        />

                        <div className="grid min-w-0 gap-4 sm:gap-5 md:grid-cols-2">
                            {[
                                ["tlp", "Nomor Telepon"],
                                ["email", "Email"],
                            ].map(([name, label]) => (
                                <div key={name} className="min-w-0">
                                    <label className={labelClass}>
                                        {label}
                                    </label>

                                    <input
                                        type={
                                            name === "email"
                                                ? "email"
                                                : "text"
                                        }
                                        name={name}
                                        value={
                                            form[name as "tlp" | "email"]
                                        }
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                [name]: e.target.value,
                                            })
                                        }
                                        className={inputClass}
                                    />
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className={cardClass}>
                        <CardHeader
                            title="Kategori Pertandingan"
                            description="Atur sektor, usia, harga, dan kapasitas peserta."
                            action={
                                <button
                                    type="button"
                                    onClick={tambahKategori}
                                    className={`${btnPrimary} w-full sm:w-auto`}
                                >
                                    <Plus size={16} />
                                    Tambah Kategori
                                </button>
                            }
                        />

                        <div className="space-y-3 sm:space-y-4">
                            {kelas.map((item, index) => (
                                <div
                                    key={item.id ?? `baru-${index}`}
                                    className="min-w-0 rounded-lg border border-[#e1e6dc] p-3 sm:p-4"
                                >
                                    <div className="mb-4 flex items-center justify-between gap-2">
                                        <h3 className="text-sm font-semibold text-[#293d30]">
                                            Kategori {index + 1}
                                        </h3>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setKelas((prev) =>
                                                    prev.filter(
                                                        (_, i) => i !== index
                                                    )
                                                )
                                            }
                                            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-medium text-[#b3392f] transition hover:bg-[#fbeae8]"
                                        >
                                            <Trash2 size={14} />
                                            Hapus
                                        </button>
                                    </div>

                                    <div className="grid min-w-0 gap-4 md:grid-cols-2">
                                        <div className="min-w-0">
                                            <label className={labelClass}>
                                                Sektor
                                            </label>

                                            <select
                                                value={item.sektor}
                                                onChange={(e) =>
                                                    setKelas((prev) =>
                                                        prev.map((v, i) =>
                                                            i === index
                                                                ? {
                                                                    ...v,
                                                                    sektor: e.target.value as KelasForm["sektor"],
                                                                }
                                                                : v
                                                        )
                                                    )
                                                }
                                                className={inputClass}
                                            >
                                                {[
                                                    "Tunggal Putra",
                                                    "Tunggal Putri",
                                                    "Ganda Putra",
                                                    "Ganda Putri",
                                                    "Ganda Campuran",
                                                ].map((s) => (
                                                    <option key={s}>
                                                        {s}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        {[
                                            [
                                                "kategori_usia",
                                                "Kategori Usia",
                                                "text",
                                                "Contoh: U13, U17, Umum",
                                            ],
                                            [
                                                "harga",
                                                "Harga Pendaftaran (Rp)",
                                                "number",
                                                "Contoh: 250000",
                                            ],
                                            [
                                                "kapasitas",
                                                "Kapasitas Peserta",
                                                "number",
                                                "Contoh: 32",
                                            ],
                                        ].map(
                                            ([
                                                field,
                                                label,
                                                type,
                                                placeholder,
                                            ]) => (
                                                <div
                                                    key={field}
                                                    className="min-w-0"
                                                >
                                                    <label className={labelClass}>
                                                        {label}
                                                    </label>

                                                    <input
                                                        type={type}
                                                        min={
                                                            type === "number"
                                                                ? field === "harga"
                                                                    ? "0"
                                                                    : "1"
                                                                : undefined
                                                        }
                                                        step={
                                                            field === "kapasitas"
                                                                ? "1"
                                                                : undefined
                                                        }
                                                        value={
                                                            item[field as keyof KelasForm] as string
                                                        }
                                                        onChange={(e) =>
                                                            setKelas((prev) =>
                                                                prev.map(
                                                                    (v, i) =>
                                                                        i === index
                                                                            ? {
                                                                                ...v,
                                                                                [field]: e.target.value,
                                                                            }
                                                                            : v
                                                                )
                                                            )
                                                        }
                                                        placeholder={placeholder}
                                                        className={inputClass}
                                                    />
                                                </div>
                                            )
                                        )}
                                    </div>
                                </div>
                            ))}

                            {!kelas.length && (
                                <p className="rounded-lg bg-[#edf3ea] p-4 text-sm text-[#667366]">
                                    Belum ada kategori pertandingan.
                                </p>
                            )}
                        </div>
                    </section>

                    <section className={cardClass}>
                        <CardHeader
                            title="Lapangan Pertandingan"
                            description="Atur lapangan yang tersedia untuk turnamen ini."
                            action={
                                <button
                                    type="button"
                                    onClick={tambahLapangan}
                                    className={`${btnPrimary} w-full sm:w-auto`}
                                >
                                    <Plus size={16} />
                                    Tambah Lapangan
                                </button>
                            }
                        />

                        {lapanganLoading ? (
                            <p className="text-sm text-[#667366]">
                                Memuat data lapangan...
                            </p>
                        ) : lapanganError ? (
                            <p
                                role="alert"
                                className="text-sm text-[#b3392f]"
                            >
                                Gagal mengambil data lapangan.
                            </p>
                        ) : (
                            <div className="space-y-3 sm:space-y-4">
                                {lapangan.map((item, index) => (
                                    <div
                                        key={item.id ?? `baru-${index}`}
                                        className="flex min-w-0 items-end gap-2 rounded-lg border border-[#e1e6dc] p-3 sm:gap-3 sm:p-4"
                                    >
                                        <div className="min-w-0 flex-1">
                                            <label className={labelClass}>
                                                Nama Lapangan {index + 1}
                                            </label>

                                            <input
                                                value={item.nama_lapangan}
                                                onChange={(e) =>
                                                    setLapangan((prev) =>
                                                        prev.map((v, i) =>
                                                            i === index
                                                                ? {
                                                                    ...v,
                                                                    nama_lapangan: e.target.value,
                                                                }
                                                                : v
                                                        )
                                                    )
                                                }
                                                placeholder="Contoh: Lapangan 1"
                                                className={inputClass}
                                            />
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setLapangan((prev) =>
                                                    prev.filter(
                                                        (_, i) => i !== index
                                                    )
                                                )
                                            }
                                            className="mb-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#b3392f]/30 text-[#b3392f] transition hover:bg-[#fbeae8]"
                                            title="Hapus lapangan"
                                            aria-label="Hapus lapangan"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                ))}

                                {!lapangan.length && (
                                    <p className="rounded-lg bg-[#edf3ea] p-4 text-sm text-[#667366]">
                                        Belum ada lapangan. Klik Tambah Lapangan.
                                    </p>
                                )}
                            </div>
                        )}
                    </section>

                    <section className={cardClass}>
                        <h2 className="text-base font-semibold text-[#293d30]">
                            Status Turnamen
                        </h2>

                        <p className="mt-1 text-sm text-[#667366]">
                            Status selain dibatalkan mengikuti tanggal secara otomatis.
                        </p>

                        <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-lg border border-[#e1e6dc] p-3 sm:mt-5 sm:p-4">
                            <input
                                type="checkbox"
                                checked={form.dibatalkan}
                                disabled={tournament.status === "dibatalkan"}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        dibatalkan: e.target.checked,
                                    })
                                }
                                className="mt-1 h-4 w-4 shrink-0 accent-[#b3392f]"
                            />

                            <span className="min-w-0">
                                <span className="block text-sm font-medium text-[#b3392f]">
                                    Batalkan turnamen
                                </span>

                                <span className="mt-1 block text-xs leading-relaxed text-[#667366]">
                                    {tournament.status === "dibatalkan"
                                        ? "Turnamen ini sudah dibatalkan."
                                        : "Status turnamen akan berubah menjadi dibatalkan."}
                                </span>
                            </span>
                        </label>
                    </section>

                    {errorMessage && (
                        <div
                            role="alert"
                            className="break-words rounded-lg border border-[#b3392f]/30 bg-[#fbeae8] p-3 text-sm text-[#b3392f] sm:p-4"
                        >
                            {errorMessage}
                        </div>
                    )}

                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={() => router.back()}
                            className={`${btnSecondary} w-full sm:w-auto`}
                        >
                            Batal
                        </button>

                        <button
                            type="submit"
                            disabled={
                                mutation.isPending ||
                                lapanganLoading ||
                                lapanganError
                            }
                            className={`${btnPrimary} w-full sm:w-auto`}
                        >
                            {mutation.isPending ? (
                                <LoaderCircle
                                    size={16}
                                    className="animate-spin"
                                />
                            ) : (
                                <Save size={16} />
                            )}

                            {mutation.isPending
                                ? "Menyimpan..."
                                : "Simpan Perubahan"}
                        </button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}