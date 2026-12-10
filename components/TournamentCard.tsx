import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin } from "lucide-react";

import type { TurnamenApi } from "@/lib/turnamen-api";

type Props = {
    tournament: TurnamenApi;
};

const statusStyle: Record<string, string> = {
    akan_datang: "bg-blue-100 text-blue-800 border border-blue-200",
    berlangsung: "bg-green-100 text-green-800 border border-green-200",
    pendaftaran: "bg-[#ABE0AF] text-[#14251D] border border-[#8BCF94]",
    selesai: "bg-gray-200 text-gray-700 border border-gray-300",
};

const statusLabel: Record<string, string> = {
    akan_datang: "Akan Datang",
    berlangsung: "Berlangsung",
    pendaftaran: "Pendaftaran",
    selesai: "Selesai",
};

function formatDate(date?: string | null) {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Jakarta",
    });
}

export default function TournamentCard({ tournament }: Props) {
    const ageCategories = [
        ...new Set(
            (tournament.kelas_turnamen ?? []).map(
                (kelas) => kelas.kategori_usia
            )
        ),
    ];

    const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";

    const imageSrc = tournament.gambar
        ? `${API_URL}${tournament.gambar}`
        : "/foto/turnamen.jpg";

    console.log("Gambar turnamen:", tournament.gambar);
    console.log("Image source:", imageSrc);

    return (
        <article className="group flex flex-col gap-4 rounded-xl border border-[#E3EAE3] bg-white p-4 transition-colors hover:border-[#B8CBB9] sm:flex-row sm:items-center sm:gap-5 sm:p-5">
            <div className="relative h-36 w-full shrink-0 overflow-hidden rounded-lg bg-[#F3F6F2] sm:h-28 sm:w-24">
                <Image
                    src={imageSrc}
                    alt={tournament.nama}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 100vw, 96px"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
            </div>

            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold text-[#344035]">
                        {tournament.nama}
                    </h3>
                </div>

                <div className="mt-2 space-y-1.5">
                    <p className="flex items-start gap-2 text-xs text-gray-500">
                        <MapPin
                            size={14}
                            className="mt-0.5 shrink-0 text-[#718474]"
                        />
                        <span>
                            {tournament.alamat || tournament.venue}
                        </span>
                    </p>

                    <p className="flex items-center gap-2 text-xs text-gray-500">
                        <CalendarDays
                            size={14}
                            className="shrink-0 text-[#718474]"
                        />
                        <span>
                            {formatDate(tournament.tanggal_mulai)}
                            {" - "}
                            {formatDate(tournament.tanggal_berakhir)}
                        </span>
                    </p>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                    {ageCategories.length > 0 ? (
                        ageCategories.map((category) => (
                            <span
                                key={category}
                                className="rounded-md bg-[#EDF3EB] px-2.5 py-1 text-[11px] font-medium text-[#526C55]"
                            >
                                {category}
                            </span>
                        ))
                    ) : (
                        <span className="text-xs text-gray-400">
                            Belum ada kategori
                        </span>
                    )}
                </div>
            </div>

            <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#EEF1ED] pt-3 sm:flex-col sm:items-end sm:justify-center sm:border-0 sm:pt-0">
                <span
                    className={`rounded-full px-4 py-1 text-[11px] font-semibold ${statusStyle[tournament.status] ??
                        "bg-gray-100 text-gray-600"
                        }`}
                >
                    {statusLabel[tournament.status] ?? tournament.status}
                </span>

                <Link
                    href={`/tournament/${tournament.slug}`}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#344F3A]"
                >
                    Lihat selengkapnya
                    <ArrowRight size={14} />
                </Link>
            </div>
        </article>
    );
}