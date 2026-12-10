"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import AdminLayout from "@/components/admin/AdminLayout";
import ArtikelForm from "@/components/admin/artikel/ArtikelForm";

type ArtikelFormData = {
    id: number;
    judul: string;
    kategori: string;
    gambar: string;
    isi: string;
    status: "Draft" | "Dipublikasikan";
};

export default function EditArtikelPage() {
    const params = useParams<{ id: string }>();
    const id = params.id;

    const API_URL = process.env.NEXT_PUBLIC_API_URL;

    const [article, setArticle] = useState<ArtikelFormData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchArticle = async () => {
            try {
                const token = localStorage.getItem("token_admin");

                if (!token) {
                    throw new Error("Token tidak ditemukan. Silakan login kembali.");
                }

                const response = await fetch(`${API_URL}/articles/${id}`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                    cache: "no-store",
                });

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(
                        result.message || "Gagal mengambil data berita."
                    );
                }

                const data = result;

                setArticle({
                    id: Number(data.id),
                    judul: data.judul || "",
                    kategori: data.kategori || "",
                    gambar: data.gambar || "",
                    isi: data.deskripsi || "",
                    status: data.publish_at
                        ? "Dipublikasikan"
                        : "Draft",
                });
            } catch (error) {
                console.error("Gagal mengambil berita:", error);
            } finally {
                setLoading(false);
            }
        };

        if (id && API_URL) {
            fetchArticle();
        } else {
            setLoading(false);
        }
    }, [id, API_URL]);

    return (
        <AdminLayout title="">
            <div className="mx-auto w-full min-w-0 max-w-7xl overflow-hidden pb-6 sm:pb-8">
                {loading ? (
                    <div className="rounded-xl px-4 py-12 text-center text-sm text-[#667366] sm:py-16">
                        Memuat data berita...
                    </div>
                ) : article ? (
                    <ArtikelForm
                        key={id}
                        mode="edit"
                        initialData={article}
                    />
                ) : (
                    <div className="rounded-xl border border-[#E1E6DC] bg-white px-4 py-12 text-center sm:px-5 sm:py-16">
                        <p className="font-semibold text-[#293D30]">
                            Data berita tidak ditemukan.
                        </p>
                        <p className="mt-1 text-sm text-[#667366]">
                            Periksa kembali berita yang ingin diedit.
                        </p>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}