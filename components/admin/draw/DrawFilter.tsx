"use client";

import { ChevronDown, Eye } from "lucide-react";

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

type Props = {
    turnamenList: Turnamen[];
    kelasList: KelasTurnamen[];
    turnamen: string;
    kelasId: string;
    loadingTurnamen: boolean;
    loadingKelas: boolean;
    onTurnamenChange: (value: string) => void;
    onKelasChange: (value: string) => void;
    onView: () => void;
};

export default function DrawFilter({
    turnamenList,
    kelasList,
    turnamen,
    kelasId,
    loadingTurnamen,
    loadingKelas,
    onTurnamenChange,
    onKelasChange,
    onView,
}: Props) {
    const selectClass =
        "w-full min-w-0 appearance-none rounded-lg border border-[#e1e6dc] bg-white px-3 py-3 pr-10 text-sm text-[#344035] outline-none transition placeholder:text-gray-400 focus:border-[#6c9b73] focus:ring-2 focus:ring-[#6c9b73]/10 disabled:cursor-not-allowed disabled:bg-[#f7f9f6] disabled:text-gray-400 sm:px-4";

    return (
        <section className="w-full min-w-0 rounded-xl border border-[#e1e6dc] bg-white p-4 sm:p-6">
            <div className="mb-5">
                <h2 className="text-sm font-semibold text-[#293d30] sm:text-base">
                    Pilih Kategori Draw
                </h2>

                <p className="mt-1 text-xs leading-relaxed text-[#899389] sm:text-sm">
                    Tentukan turnamen dan kelas pertandingan yang ingin ditampilkan.
                </p>
            </div>

            <div className="grid min-w-0 grid-cols-1 items-end gap-4 md:grid-cols-2 xl:grid-cols-[1.4fr_1fr_auto]">
                <div className="min-w-0">
                    <label className="mb-2 block text-xs font-medium text-[#526153] sm:text-sm">
                        Turnamen
                    </label>

                    <div className="relative">
                        <select
                            value={turnamen}
                            onChange={e => onTurnamenChange(e.target.value)}
                            disabled={loadingTurnamen}
                            className={selectClass}
                        >
                            <option value="">
                                {loadingTurnamen
                                    ? "Memuat turnamen..."
                                    : "Pilih turnamen"}
                            </option>

                            {turnamenList.map(item => (
                                <option
                                    key={item.id}
                                    value={String(item.id)}
                                >
                                    {item.nama}
                                </option>
                            ))}
                        </select>

                        <ChevronDown
                            size={16}
                            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#899389]"
                        />
                    </div>
                </div>

                <div className="min-w-0">
                    <label className="mb-2 block text-xs font-medium text-[#526153] sm:text-sm">
                        Sektor dan Kategori Usia
                    </label>

                    <div className="relative">
                        <select
                            value={kelasId}
                            onChange={e => onKelasChange(e.target.value)}
                            disabled={
                                loadingKelas ||
                                kelasList.length === 0
                            }
                            className={selectClass}
                        >
                            <option value="">
                                {loadingKelas
                                    ? "Memuat kelas..."
                                    : "Pilih kelas turnamen"}
                            </option>

                            {kelasList.map(item => (
                                <option
                                    key={item.id}
                                    value={String(item.id)}
                                >
                                    {item.sektor} · {item.kategori_usia}
                                </option>
                            ))}
                        </select>

                        <ChevronDown
                            size={16}
                            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#899389]"
                        />
                    </div>
                </div>

                <button
                    onClick={onView}
                    disabled={!kelasId || loadingKelas}
                    className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#344035] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#26352a] disabled:cursor-not-allowed disabled:opacity-50 xl:w-auto xl:min-w-[130px]"
                >
                    <Eye size={17} />
                    Lihat Draw
                </button>
            </div>
        </section>
    );
}