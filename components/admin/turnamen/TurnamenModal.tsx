"use client";

import { X } from "lucide-react";
import { TurnamenApi } from "@/lib/turnamen-api";

type KelasTurnamenWithCapacity = TurnamenApi["kelas_turnamen"][number] & {
    kapasitas?: number;
};

type Props = {
    tournament: TurnamenApi | null;
    onClose: () => void;
};

const sectorLabels: Record<string, string> = {
    MS: "Tunggal Putra",
    WS: "Tunggal Putri",
    MD: "Ganda Putra",
    WD: "Ganda Putri",
    XD: "Ganda Campuran",
};

export default function TurnamenModal({
    tournament,
    onClose,
}: Props) {
    if (!tournament) return null;

    const categories = Array.from(
        new Set(tournament.kelas_turnamen?.map((item) => item.kategori_usia) ?? [])
    );

    return (
        <div
            onClick={onClose}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#293d30]/50 p-4"
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-label="Kategori Turnamen"
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-2xl rounded-xl border border-[#e1e6dc] bg-[#ffffff] p-5"
            >
                <div className="mb-5 flex items-start justify-between gap-3">
                    <div>
                        <h2 className="text-base font-semibold text-[#293d30]">
                            Kategori Turnamen
                        </h2>
                        <p className="mt-1 text-sm text-[#667366]">
                            {tournament.nama}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup"
                        className="rounded-lg p-2 text-[#667366] transition hover:bg-[#edf3ea] hover:text-[#426448] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#426448]"
                    >
                        <X size={20} />
                    </button>
                </div>

                {categories.length > 0 ? (
                    <div className="max-h-[60vh] space-y-5 overflow-y-auto">
                        {categories.map((category) => {
                            const items = tournament.kelas_turnamen.filter(
                                (item) => item.kategori_usia === category
                            ) as KelasTurnamenWithCapacity[];

                            return (
                                <div key={category}>
                                    <h3 className="mb-3 text-sm font-semibold text-[#293d30]">
                                        {category}
                                    </h3>

                                    <div className="overflow-x-auto rounded-lg border border-[#e1e6dc]">
                                        <table className="w-full text-left text-sm">
                                            <thead className="border-b border-[#e1e6dc] bg-[#edf3ea] text-xs font-medium text-[#667366]">
                                                <tr>
                                                    <th className="px-4 py-3">Sektor</th>
                                                    <th className="px-4 py-3">Harga</th>
                                                    <th className="px-4 py-3">Kapasitas</th>
                                                </tr>
                                            </thead>

                                            <tbody className="divide-y divide-[#e1e6dc]">
                                                {items.map((item) => (
                                                    <tr key={item.id}>
                                                        <td className="px-4 py-3 font-medium text-[#293d30]">
                                                            {sectorLabels[item.sektor] ?? item.sektor}
                                                        </td>
                                                        <td className="px-4 py-3 text-[#293d30]">
                                                            {new Intl.NumberFormat("id-ID", {
                                                                style: "currency",
                                                                currency: "IDR",
                                                                maximumFractionDigits: 0,
                                                            }).format(item.harga)}
                                                        </td>
                                                        <td className="px-4 py-3 text-[#293d30]">
                                                            {item.kapasitas != null
                                                                ? `${item.kapasitas} peserta`
                                                                : "-"}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="rounded-lg bg-[#edf3ea] py-10 text-center text-sm text-[#667366]">
                        Belum ada kategori turnamen.
                    </div>
                )}

                <div className="mt-6 flex justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        className="inline-flex items-center justify-center rounded-lg bg-[#426448] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#526b53] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#426448]"
                    >
                        Tutup
                    </button>
                </div>
            </div>
        </div>
    );
}