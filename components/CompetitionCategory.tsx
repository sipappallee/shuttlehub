import type { TurnamenApi } from "@/lib/turnamen-api";
import type { TournamentPlayerApi } from "@/lib/turnamen-player-api";
import { useState } from "react";

type Props = {
    tournament: TurnamenApi;
    players: TournamentPlayerApi[];
};

const categories = [
    { kode: "MS", nama: "Tunggal Putra" },
    { kode: "WS", nama: "Tunggal Putri" },
    { kode: "MD", nama: "Ganda Putra" },
    { kode: "WD", nama: "Ganda Putri" },
    { kode: "XD", nama: "Ganda Campuran" },
];

const formatPrice = (price: number | string) =>
    new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(Number(price));

export default function CompetitionCategories({
    tournament,
    players,
}: Props) {
    const classes = tournament.kelas_turnamen ?? [];

    const ageCategories = [...new Set(
        classes.map((item) => item.kategori_usia).filter(Boolean)
    )];

    const [selectedAge, setSelectedAge] = useState(ageCategories[0] ?? "");

    return (
        <section className="mt-6 overflow-hidden rounded-xl border border-[#e5ebe5] bg-white shadow-sm">
            <div className="border-b border-[#edf1ed] px-4 py-4 sm:px-5">
                <h2 className="text-sm font-bold text-[#344035]">
                    Ringkasan Pendaftaran
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                    Informasi sektor, biaya pendaftaran, dan jumlah peserta.
                </p>
            </div>

            <div className="flex items-center justify-between gap-3 bg-[#f8faf8] px-4 py-3 sm:px-5">
                <label htmlFor="ageCategory" className="text-xs font-semibold text-[#344035]">
                    Kategori Usia
                </label>

                <select
                    id="ageCategory"
                    value={selectedAge}
                    onChange={(e) => setSelectedAge(e.target.value)}
                    className="rounded-lg border border-[#dce5dc] bg-white px-3 py-2 text-xs text-[#344035] outline-none focus:border-[#789b7b]"
                >
                    {ageCategories.map((age) => (
                        <option key={age} value={age}>{age}</option>
                    ))}
                </select>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-xs">
                    <thead>
                        <tr className="border-b border-[#edf1ed] text-[10px] text-gray-500">
                            <th className="px-4 py-3">SEKTOR</th>
                            <th className="px-4 py-3">BIAYA REGISTRASI</th>
                            <th className="px-4 py-3">TERDAFTAR</th>
                        </tr>
                    </thead>

                    <tbody>
                        {categories.map((item) => {
                            const kelas = classes.find(
                                (kelas) =>
                                    kelas.sektor === item.nama &&
                                    kelas.kategori_usia === selectedAge
                            );

                            const peserta = players.filter(
                                (player) =>
                                    player.sektor === item.nama &&
                                    player.kategori_usia === selectedAge
                            );

                            const isDoubles = ["MD", "WD", "XD"].includes(item.kode);

                            const jumlah = isDoubles
                                ? new Set(peserta.map((p) => p.pendaftaran_id)).size
                                : peserta.length;

                            return (
                                <tr
                                    key={item.kode}
                                    className="border-b border-[#f0f3f0] last:border-0 hover:bg-[#f8faf8]"
                                >
                                    <td className="px-4 py-3 font-semibold text-[#344035]">
                                        {item.nama}
                                    </td>
                                    <td className="px-4 py-3 font-medium text-[#344035]">
                                        {kelas ? formatPrice(kelas.harga) : "-"}
                                    </td>
                                    <td className="px-4 py-3 font-semibold text-[#426b48]">
                                        {jumlah} {isDoubles ? "pasangan" : "pemain"}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </section>
    );
}