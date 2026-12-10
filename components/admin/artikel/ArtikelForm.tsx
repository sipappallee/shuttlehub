"use client";

import { useEffect, useState, FormEvent, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ImagePlus } from "lucide-react";
import Link from "next/link";

export type ArtikelFormData = {
    id?: number;
    judul: string;
    kategori: string;
    gambar: string;
    isi: string;
    status: "Draft" | "Dipublikasikan";
};

type Props = {
    mode: "tambah" | "edit";
    initialData?: ArtikelFormData;
};

export default function ArtikelForm({ mode, initialData }: Props) {
    const router = useRouter();
    const API_URL = process.env.NEXT_PUBLIC_API_URL;

    const [form, setForm] = useState<ArtikelFormData>(
        initialData || {
            judul: "",
            kategori: "",
            gambar: "",
            isi: "",
            status: "Draft",
        }
    );

    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [previewImage, setPreviewImage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        return () => {
            if (previewImage.startsWith("blob:")) {
                URL.revokeObjectURL(previewImage);
            }
        };
    }, [previewImage]);

    const handleChange = (
        e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];

        if (!file) return;

        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

        if (!allowedTypes.includes(file.type)) {
            alert("Format gambar harus JPG, PNG, atau WEBP.");
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            alert("Ukuran gambar maksimal 5 MB.");
            e.target.value = "";
            return;
        }

        setSelectedImage(file);
        setPreviewImage(URL.createObjectURL(file));
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!API_URL) {
            alert("URL API belum dikonfigurasi.");
            return;
        }

        if (mode === "edit" && !initialData?.id) {
            alert("ID berita tidak ditemukan.");
            return;
        }

        setIsSubmitting(true);

        try {
            const baseUrl = API_URL.replace(/\/$/, "");
            const token = localStorage.getItem("token_admin");

            if (!token) {
                throw new Error("Token tidak ditemukan. Silakan login kembali.");
            }

            const payload = {
                judul: form.judul,
                deskripsi: form.isi,
                kategori: form.kategori,
                gambar: form.gambar.startsWith("blob:") ? "" : form.gambar,
                publish_at:
                    form.status === "Dipublikasikan"
                        ? new Date().toISOString()
                        : null,
            };

            const url =
                mode === "tambah"
                    ? `${baseUrl}/articles`
                    : `${baseUrl}/articles/${initialData?.id}`;

            const response = await fetch(url, {
                method: mode === "tambah" ? "POST" : "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(payload),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Gagal menyimpan berita.");
            }

            const articleId =
                mode === "tambah" ? result.data?.id : initialData?.id;

            if (!articleId) {
                throw new Error("ID berita tidak ditemukan dari respons backend.");
            }

            if (selectedImage) {
                const formData = new FormData();
                formData.append("gambar", selectedImage);

                const uploadResponse = await fetch(
                    `${baseUrl}/articles/${articleId}/gambar/shuttlehub`,
                    {
                        method: "POST",
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                        body: formData,
                    }
                );

                const uploadResult = await uploadResponse.json();

                if (!uploadResponse.ok) {
                    throw new Error(
                        uploadResult.message || "Gagal mengupload gambar berita."
                    );
                }
            }

            alert(
                mode === "tambah"
                    ? "Berita berhasil ditambahkan!"
                    : "Berita berhasil diperbarui!"
            );

            router.push("/admin/artikel");
            router.refresh();
        } catch (error) {
            console.error("Gagal menyimpan berita:", error);

            alert(
                error instanceof Error
                    ? error.message
                    : "Terjadi kesalahan saat menyimpan berita."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const gambarTampil = previewImage
        ? previewImage
        : form.gambar
            ? form.gambar.startsWith("http")
                ? form.gambar
                : `${API_URL?.replace(/\/$/, "")}${form.gambar}`
            : "";

    const inputStyle =
        "w-full min-w-0 rounded-lg border border-[#E1E6DC] bg-white px-3.5 py-3 text-sm text-[#293D30] outline-none transition placeholder:text-[#A0AAA0] focus:border-[#426448] sm:px-4";

    return (
        <div className="mx-auto w-full min-w-0 max-w-7xl space-y-5 overflow-hidden pb-6 sm:space-y-8 sm:pb-10">
            <div>
                <button
                    type="button"
                    onClick={() => router.back()}
                    className="mb-4 inline-flex items-center gap-2 text-sm text-[#667366] transition hover:text-[#426448]"
                >
                    <ArrowLeft size={16} />
                    Kembali
                </button>

                <div>
                    <h1 className="text-xl font-semibold tracking-tight text-[#293D30] sm:text-2xl">
                        {mode === "tambah" ? "Tambah Berita" : "Edit Berita"}
                    </h1>
                    <p className="mt-1 text-xs leading-5 text-[#667366] sm:text-sm">
                        {mode === "tambah"
                            ? "Buat berita baru untuk ditampilkan di ShuttleHub."
                            : "Perbarui informasi dan konten berita."}
                    </p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="min-w-0 space-y-4 sm:space-y-5">
                <section className="min-w-0 rounded-xl border border-[#E1E6DC] bg-white p-4 sm:p-6">
                    <h2 className="text-base font-semibold text-[#293D30]">
                        Informasi Berita
                    </h2>
                    <p className="mt-1 text-xs text-[#667366] sm:text-sm">
                        Masukkan informasi dasar berita.
                    </p>

                    <div className="mt-5 grid min-w-0 grid-cols-1 gap-4 sm:mt-6 sm:gap-5 md:grid-cols-2">
                        <div className="min-w-0 md:col-span-2">
                            <label className="mb-2 block text-sm font-medium text-[#344035]">
                                Judul Berita
                            </label>
                            <input
                                type="text"
                                name="judul"
                                value={form.judul}
                                onChange={handleChange}
                                required
                                placeholder="Masukkan judul berita"
                                className={inputStyle}
                            />
                        </div>

                        <div className="min-w-0">
                            <label className="mb-2 block text-sm font-medium text-[#344035]">
                                Kategori
                            </label>
                            <select
                                name="kategori"
                                value={form.kategori}
                                onChange={handleChange}
                                required
                                className={inputStyle}
                            >
                                <option value="">Pilih kategori</option>
                                <option value="turnamen">Turnamen</option>
                                <option value="atlet">Atlet</option>
                                <option value="kiat dan teknik">Kiat dan Teknik</option>
                            </select>
                        </div>
                    </div>
                </section>

                <section className="min-w-0 rounded-xl border border-[#E1E6DC] bg-white p-4 sm:p-6">
                    <h2 className="text-base font-semibold text-[#293D30]">
                        Gambar Berita
                    </h2>
                    <p className="mt-1 text-xs text-[#667366] sm:text-sm">
                        Pilih gambar utama yang mewakili berita.
                    </p>

                    <div className="mt-4 sm:mt-5">
                        <label
                            htmlFor="gambar"
                            className="flex min-h-[180px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-[#C9D6C6] bg-[#F7F9F6] transition hover:bg-[#F1F5EF] sm:min-h-[220px]"
                        >
                            {gambarTampil ? (
                                <img
                                    src={gambarTampil}
                                    alt="Preview berita"
                                    className="h-48 w-full object-cover sm:h-[280px]"
                                />
                            ) : (
                                <>
                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E6EFE5] text-[#426448] sm:h-12 sm:w-12">
                                        <ImagePlus size={22} />
                                    </div>
                                    <p className="mt-3 text-center text-sm font-semibold text-[#293D30]">
                                        Klik untuk upload gambar
                                    </p>
                                    <p className="mt-1 px-3 text-center text-xs text-[#879187]">
                                        JPG, PNG, atau WEBP (Maks. 5 MB)
                                    </p>
                                </>
                            )}
                        </label>

                        <input
                            id="gambar"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleImageChange}
                            className="hidden"
                        />

                        {selectedImage && (
                            <p className="mt-2 break-all text-xs text-[#667366]">
                                Gambar dipilih: {selectedImage.name}
                            </p>
                        )}
                    </div>
                </section>

                <section className="min-w-0 rounded-xl border border-[#E1E6DC] bg-white p-4 sm:p-6">
                    <h2 className="text-base font-semibold text-[#293D30]">
                        Isi Artikel
                    </h2>
                    <p className="mt-1 text-xs text-[#667366] sm:text-sm">
                        Tulis konten lengkap artikel.
                    </p>

                    <textarea
                        name="isi"
                        value={form.isi}
                        onChange={handleChange}
                        required
                        rows={10}
                        placeholder="Mulai tulis isi berita di sini..."
                        className={`${inputStyle} mt-4 resize-y leading-7 sm:mt-5`}
                    />
                </section>

                <section className="min-w-0 rounded-xl border border-[#E1E6DC] bg-white p-4 sm:p-6">
                    <h2 className="text-base font-semibold text-[#293D30]">
                        Pengaturan Publikasi
                    </h2>
                    <p className="mt-1 text-xs text-[#667366] sm:text-sm">
                        Tentukan status berita yang akan disimpan.
                    </p>

                    <div className="mt-4 sm:mt-5">
                        <label className="mb-2 block text-sm font-medium text-[#344035]">
                            Status Berita
                        </label>
                        <select
                            name="status"
                            value={form.status}
                            onChange={handleChange}
                            className={`${inputStyle} md:max-w-sm`}
                        >
                            <option value="Draft">Draft</option>
                            <option value="Dipublikasikan">Dipublikasikan</option>
                        </select>
                    </div>
                </section>

                <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
                    <Link
                        href="/admin/artikel"
                        className="w-full rounded-lg border border-[#E1E6DC] bg-white px-5 py-3 text-center text-sm font-medium text-[#667366] transition hover:bg-[#F7F9F6] sm:w-auto"
                    >
                        Batal
                    </Link>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#426448] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#526B53] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                    >
                        {isSubmitting
                            ? "Menyimpan..."
                            : mode === "tambah"
                                ? "Simpan Berita"
                                : "Simpan Perubahan"}
                    </button>
                </div>
            </form>
        </div>
    );
}