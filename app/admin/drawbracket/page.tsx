"use client";

import { useEffect, useState } from "react";
import { GitFork, Shuffle } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import DrawBracket, { type PesertaDraw, type DataPertandingan } from "@/components/admin/draw/DrawBracket";
import DrawFilter from "@/components/admin/draw/DrawFilter";
import { getDraw, saveDraw, updateDrawStatus } from "@/lib/draw-api";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";

type Turnamen = {
    id: number;
    nama: string;
    slug: string;
};

type KelasTurnamen = {
    id: number;
    turnamen_id: number;
    sektor: string;
    kategori_usia: string;
    kapasitas: number;
};

type DrawData = {
    id: number;
    peserta: PesertaDraw[];
    status: "draft" | "published";
};

async function fetchData<T>(url: string): Promise<T> {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Gagal mengambil data dari server.");
    }

    return response.json();
}

function shufflePeserta(peserta: PesertaDraw[]) {
    const hasil = [...peserta];

    for (let i = hasil.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [hasil[i], hasil[j]] = [hasil[j], hasil[i]];
    }

    return hasil;
}

export default function DrawBracketPage() {
    const [turnamenList, setTurnamenList] = useState<Turnamen[]>([]);
    const [kelasList, setKelasList] = useState<KelasTurnamen[]>([]);
    const [turnamen, setTurnamen] = useState("");
    const [kelasId, setKelasId] = useState("");

    const [viewTurnamen, setViewTurnamen] = useState("");
    const [viewKelas, setViewKelas] = useState<KelasTurnamen>({
        id: 0,
        turnamen_id: 0,
        sektor: "",
        kategori_usia: "",
        kapasitas: 0,
    });

    const [peserta, setPeserta] = useState<PesertaDraw[]>([]);
    const [pesertaDraw, setPesertaDraw] = useState<PesertaDraw[]>([]);
    const [drawData, setDrawData] = useState<Record<string, DrawData>>({});
    const [pertandingan, setPertandingan] = useState<DataPertandingan[]>([]);

    const [showDraw, setShowDraw] = useState(false);
    const [loadingTurnamen, setLoadingTurnamen] = useState(true);
    const [loadingKelas, setLoadingKelas] = useState(false);
    const [loadingPeserta, setLoadingPeserta] = useState(false);
    const [loadingDraw, setLoadingDraw] = useState(false);
    const [generating, setGenerating] = useState(false);
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [error, setError] = useState("");

    const currentDraw = drawData[String(viewKelas.id)];
    const isPublic = currentDraw?.status === "published";
    const drawGenerated = showDraw && !!currentDraw;

    const kategori = viewKelas.sektor;
    const usia = viewKelas.kategori_usia;

    useEffect(() => {
        async function loadTurnamen() {
            try {
                const data = await fetchData<Turnamen[]>(
                    `${API_URL}/turnamen`
                );

                setTurnamenList(data);
            } catch {
                setError("Gagal mengambil turnamen.");
            } finally {
                setLoadingTurnamen(false);
            }
        }

        loadTurnamen();
    }, []);

    useEffect(() => {
        if (!turnamen) {
            setKelasList([]);
            setKelasId("");
            setLoadingKelas(false);
            return;
        }

        let ignore = false;

        async function loadKelas() {
            try {
                setLoadingKelas(true);

                const data = await fetchData<KelasTurnamen[]>(
                    `${API_URL}/turnamen/${turnamen}/kelas-turnamen`
                );

                if (!ignore) {
                    setKelasList(data);
                }
            } catch {
                if (!ignore) {
                    setKelasList([]);
                    setError("Gagal mengambil kelas.");
                }
            } finally {
                if (!ignore) {
                    setLoadingKelas(false);
                }
            }
        }

        loadKelas();

        return () => {
            ignore = true;
        };
    }, [turnamen]);

    useEffect(() => {
        if (!viewTurnamen || !viewKelas.id) {
            setPeserta([]);
            return;
        }

        let ignore = false;

        async function loadPeserta() {
            try {
                setLoadingPeserta(true);

                const result = await fetchData<{ data: PesertaDraw[] }>(
                    `${API_URL}/turnamen/${viewTurnamen}/peserta`
                );

                if (!ignore) {
                    setPeserta(
                        result.data.filter(
                            (item) =>
                                Number(item.kelas_turnamen_id) === viewKelas.id
                        )
                    );
                }
            } catch {
                if (!ignore) {
                    setPeserta([]);
                    setError("Gagal mengambil peserta.");
                }
            } finally {
                if (!ignore) {
                    setLoadingPeserta(false);
                }
            }
        }

        loadPeserta();

        return () => {
            ignore = true;
        };
    }, [viewTurnamen, viewKelas]);

    useEffect(() => {
        if (!viewKelas.id) {
            setPertandingan([]);
            return;
        }

        let ignore = false;

        async function loadPertandingan() {
            try {
                const token = localStorage.getItem("token_admin");

                const response = await fetch(`${API_URL}/pertandingan`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                    cache: "no-store",
                });

                if (!response.ok) {
                    throw new Error("Gagal mengambil pertandingan.");
                }

                const result = await response.json();

                const data = Array.isArray(result)
                    ? result
                    : result.data || [];

                const filtered = data.filter((item: DataPertandingan) => {
                    const id =
                        typeof item.kelas_turnamen_id === "object"
                            ? item.kelas_turnamen_id.id
                            : item.kelas_turnamen_id;

                    return Number(id) === viewKelas.id;
                });

                if (!ignore) {
                    setPertandingan(filtered);
                }
            } catch {
                if (!ignore) {
                    setPertandingan([]);
                    setError("Gagal mengambil data pertandingan.");
                }
            }
        }

        loadPertandingan();

        return () => {
            ignore = true;
        };
    }, [viewKelas]);

    useEffect(() => {
        if (!viewKelas.id) {
            setShowDraw(false);
            setPesertaDraw([]);
            return;
        }

        let ignore = false;

        async function loadDraw() {
            try {
                setLoadingDraw(true);
                setShowDraw(false);

                const draw = await getDraw(String(viewKelas.id));

                if (ignore) return;

                if (!draw) {
                    setDrawData((prev) => {
                        const next = { ...prev };
                        delete next[String(viewKelas.id)];
                        return next;
                    });

                    setPesertaDraw([]);
                } else {
                    setDrawData((prev) => ({
                        ...prev,
                        [viewKelas.id]: draw,
                    }));

                    setPesertaDraw(draw.peserta);
                }

                setShowDraw(true);
            } catch {
                if (!ignore) {
                    setError("Gagal mengambil draw.");
                }
            } finally {
                if (!ignore) {
                    setLoadingDraw(false);
                }
            }
        }

        loadDraw();

        return () => {
            ignore = true;
        };
    }, [viewKelas]);

    const handleGenerateDraw = async () => {
        if (!viewKelas.id || generating) return;

        if (isPublic) {
            setError("Draw sudah dipublikasikan dan tidak bisa diacak ulang.");
            return;
        }

        if (peserta.length < 2) {
            setError("Minimal harus ada 2 peserta untuk membuat draw.");
            return;
        }

        try {
            setGenerating(true);
            setError("");

            const draw = await saveDraw(
                String(viewKelas.id),
                shufflePeserta(peserta)
            );

            setDrawData((prev) => ({
                ...prev,
                [viewKelas.id]: draw,
            }));

            setPesertaDraw(draw.peserta);
        } catch {
            setError("Gagal membuat draw.");
        } finally {
            setGenerating(false);
        }
    };

    const handlePublish = async () => {
        if (!currentDraw || isPublic || updatingStatus) return;

        try {
            setUpdatingStatus(true);
            setError("");

            await updateDrawStatus(currentDraw.id, "published");

            setDrawData((prev) => ({
                ...prev,
                [viewKelas.id]: {
                    ...prev[String(viewKelas.id)],
                    status: "published",
                },
            }));
        } catch {
            setError("Gagal mempublikasikan draw.");
        } finally {
            setUpdatingStatus(false);
        }
    };

    const handleViewDraw = () => {
        if (!turnamen || !kelasId || loadingKelas) return;

        const kelas = kelasList.find(
            (item) => String(item.id) === kelasId
        );

        if (!kelas) return;

        setError("");
        setViewTurnamen(turnamen);
        setViewKelas(kelas);
    };

    return (
        <AdminLayout title="Draw & Bracket">
            <div className="mx-auto w-full min-w-0 max-w-7xl space-y-5 overflow-hidden pb-6 sm:space-y-8 sm:pb-10">
                <header className="px-1">
                    <h1 className="text-xl font-semibold tracking-tight text-[#293d30] sm:text-2xl">
                        Draw & Bracket
                    </h1>

                    <p className="mt-1 text-xs leading-relaxed text-[#667366] sm:text-sm">
                        Kelola undian dan bagan pertandingan turnamen.
                    </p>
                </header>

                <div className="w-full min-w-0">
                    <DrawFilter
                        turnamenList={turnamenList}
                        kelasList={kelasList}
                        turnamen={turnamen}
                        kelasId={kelasId}
                        loadingTurnamen={loadingTurnamen}
                        loadingKelas={loadingKelas}
                        onTurnamenChange={(value) => {
                            setTurnamen(value);
                            setKelasId("");
                            setKelasList([]);
                            setError("");
                        }}
                        onKelasChange={setKelasId}
                        onView={handleViewDraw}
                    />
                </div>

                {error && (
                    <div className="flex min-w-0 items-start justify-between gap-3 rounded-lg border border-red-100 bg-red-50 px-3 py-3 text-xs text-red-600 sm:px-4 sm:text-sm">
                        <p className="min-w-0 break-words">{error}</p>

                        <button
                            onClick={() => setError("")}
                            className="shrink-0 font-medium hover:underline"
                        >
                            Tutup
                        </button>
                    </div>
                )}

                {loadingDraw ? (
                    <div className="rounded-xl border border-[#e1e6dc] bg-white px-4 py-10 text-center sm:px-5 sm:py-16">
                        <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-[#dce6da] border-t-[#426448]" />

                        <p className="text-xs text-[#667366] sm:text-sm">
                            Memuat data draw...
                        </p>
                    </div>
                ) : drawGenerated ? (
                    <section className="min-w-0 space-y-4">
                        <div className="flex min-w-0 flex-col gap-4 rounded-xl border border-[#e1e6dc] bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                            <div className="min-w-0">
                                <p className="mb-1 text-[11px] font-medium uppercase tracking-wider text-[#667366] sm:text-xs">
                                    Turnamen
                                </p>

                                <h2 className="break-words text-base font-semibold text-[#293d30] sm:text-lg">
                                    {turnamenList.find(
                                        (item) => String(item.id) === viewTurnamen
                                    )?.nama}
                                </h2>

                                <p className="mt-1 break-words text-xs text-[#667366] sm:text-sm">
                                    {kategori} · {usia}
                                </p>
                            </div>

                            <div className="grid w-full grid-cols-1 gap-2 sm:flex sm:w-auto sm:flex-wrap">
                                {!isPublic && (
                                    <>
                                        <button
                                            onClick={handleGenerateDraw}
                                            disabled={generating || loadingPeserta}
                                            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#dce5d9] px-4 py-2.5 text-sm font-medium text-[#426448] transition hover:bg-[#f3f7f2] disabled:opacity-50 sm:w-auto"
                                        >
                                            <Shuffle size={16} />
                                            {generating ? "Mengacak..." : "Acak Ulang"}
                                        </button>

                                        <button
                                            onClick={handlePublish}
                                            disabled={updatingStatus}
                                            className="w-full rounded-lg bg-[#426448] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#526b53] disabled:opacity-50 sm:w-auto"
                                        >
                                            {updatingStatus
                                                ? "Memublikasikan..."
                                                : "Publish Draw"}
                                        </button>
                                    </>
                                )}

                                {isPublic && (
                                    <span className="inline-flex w-full items-center justify-center rounded-lg bg-[#E6EFE5] px-4 py-2.5 text-sm font-medium text-[#426448] sm:w-auto">
                                        Sudah Dipublikasikan
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="w-full min-w-0 overflow-x-auto rounded-xl">
                            <DrawBracket
                                kategori={kategori}
                                usia={usia}
                                drawGenerated={true}
                                peserta={pesertaDraw}
                                pertandingan={pertandingan}
                            />
                        </div>

                        <div className="flex min-w-0 flex-col gap-3 rounded-xl border border-[#e1e6dc] bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                            <div className="min-w-0">
                                <p className="text-sm font-semibold text-[#293d30]">
                                    Status Publikasi
                                </p>

                                <p className="mt-1 text-xs leading-relaxed text-[#667366] sm:text-sm">
                                    {isPublic
                                        ? "Draw sudah tersedia untuk publik."
                                        : "Draw masih dalam tahap draft."}
                                </p>
                            </div>

                            <span
                                className={`w-fit rounded-full px-3 py-1.5 text-xs font-medium ${
                                    isPublic
                                        ? "bg-[#E6EFE5] text-[#426448]"
                                        : "bg-[#F3EBDD] text-[#92713B]"
                                }`}
                            >
                                {isPublic ? "Published" : "Draft"}
                            </span>
                        </div>
                    </section>
                ) : showDraw ? (
                    <div className="rounded-xl border border-[#e1e6dc] bg-white px-4 py-10 text-center sm:px-5 sm:py-16">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#E6EFE5] text-[#426448] sm:h-14 sm:w-14">
                            <GitFork size={25} />
                        </div>

                        <h2 className="mt-4 text-sm font-semibold text-[#293d30] sm:text-base">
                            Draw belum tersedia
                        </h2>

                        <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[#667366] sm:text-sm">
                            Buat undian untuk menentukan susunan peserta dalam bagan pertandingan.
                        </p>

                        <button
                            onClick={handleGenerateDraw}
                            disabled={
                                generating ||
                                loadingPeserta ||
                                peserta.length < 2
                            }
                            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#426448] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#526b53] disabled:opacity-50 sm:w-auto"
                        >
                            <Shuffle size={16} />
                            {generating ? "Memproses..." : "Generate Draw"}
                        </button>

                        {!loadingPeserta && peserta.length < 2 && (
                            <p className="mt-3 text-xs text-[#667366]">
                                Minimal 2 peserta untuk membuat draw.
                            </p>
                        )}
                    </div>
                ) : (
                    <div className="rounded-xl border border-dashed border-[#d5ded2] bg-white px-4 py-10 text-center sm:px-5 sm:py-16">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#E6EFE5] text-[#426448] sm:h-14 sm:w-14">
                            <GitFork size={25} />
                        </div>

                        <h2 className="mt-4 text-sm font-semibold text-[#293d30] sm:text-base">
                            Pilih kategori pertandingan
                        </h2>

                        <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[#667366] sm:text-sm">
                            Pilih turnamen dan kelas pertandingan untuk melihat draw.
                        </p>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}