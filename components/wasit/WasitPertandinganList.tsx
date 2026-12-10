import Link from "next/link";
import { CalendarDays, Clock3, MapPin, ChevronRight, Trophy } from "lucide-react";

export type Match = {
    id: number;
    turnamen: string;
    sektor: string;
    babak: string;
    pemain1: string;
    pemain2: string;
    court: string;
    tanggal: string;
    waktu: string;
    tanggalJadwal?: string;
    waktuJadwal?: string;
    status: "Terjadwal" | "Berlangsung" | "Selesai";
    peran: string;
    pemenang?: "pemain1" | "pemain2" | null;
};

type Props = {
    matches: Match[];
};

const statusStyle = {
    Berlangsung: "bg-[#E6EFE5] text-[#426448]",
    Terjadwal: "bg-[#F3EBDD] text-[#92713B]",
    Selesai: "bg-[#E8ECE5] text-[#667366]",
};

const peranLabel: Record<string, string> = {
    wasit_utama: "Wasit Utama",
    service_judge: "Service Judge",
    hakim_garis: "Hakim Garis",
};

function jadwalSudahTiba(tanggal?: string, waktu?: string) {
    if (!tanggal || !waktu) return false;

    const tgl = String(tanggal).slice(0, 10);
    const jam = String(waktu).slice(0, 8);

    if (
        !/^\d{4}-\d{2}-\d{2}$/.test(tgl) ||
        !/^\d{2}:\d{2}(:\d{2})?$/.test(jam)
    ) {
        return false;
    }

    const jadwal = new Date(
        `${tgl}T${jam.padEnd(8, ":00")}+07:00`
    );

    if (isNaN(jadwal.getTime())) return false;

    return Date.now() >= jadwal.getTime();
}

export default function WasitPertandinganList({ matches }: Props) {
    return (
        <section className="w-full min-w-0 space-y-4 sm:space-y-5">
            <div>
                <h3 className="text-base font-semibold text-[#293D30] sm:text-lg">
                    Pertandingan Saya
                </h3>

                <p className="mt-1 text-xs text-[#849084] sm:text-sm">
                    Daftar pertandingan yang ditugaskan kepada Anda.
                </p>
            </div>

            <div className="grid min-w-0 grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 xl:grid-cols-3">
                {matches.length > 0 ? (
                    matches.map((match) => {
                        const sudahJadwal = jadwalSudahTiba(
                            match.tanggalJadwal,
                            match.waktuJadwal
                        );

                        const bolehAkses =
                            match.status === "Berlangsung" ||
                            match.status === "Selesai" ||
                            sudahJadwal;

                        return (
                            <article
                                key={match.id}
                                className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-[#E1E6DC] bg-white transition hover:border-[#C9D6C6]"
                            >
                                <div className="flex min-w-0 items-start justify-between gap-2 border-b border-[#E1E6DC] p-3.5 sm:gap-3 sm:p-4">
                                    <div className="min-w-0 flex-1">
                                        <h4 className="break-words text-sm font-semibold leading-snug text-[#293D30] sm:truncate">
                                            {match.turnamen}
                                        </h4>

                                        <p className="mt-1 break-words text-[11px] leading-relaxed text-[#849084] sm:text-xs">
                                            {match.sektor} · {match.babak}
                                        </p>
                                    </div>

                                    <span
                                        className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-medium sm:px-2.5 sm:text-xs ${statusStyle[match.status]}`}
                                    >
                                        {match.status}
                                    </span>
                                </div>

                                <div className="min-w-0 p-3.5 sm:p-4">
                                    <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                                        <div className="min-w-0 flex-1">
                                            <p
                                                className={`break-words text-xs font-semibold leading-snug sm:text-sm ${
                                                    match.pemenang === "pemain1"
                                                        ? "text-[#344F39]"
                                                        : "text-[#293D30]"
                                                }`}
                                            >
                                                {match.pemenang === "pemain1" && (
                                                    <Trophy
                                                        size={13}
                                                        className="mr-1 inline text-[#B28A3D] sm:size-[14px]"
                                                    />
                                                )}
                                                {match.pemain1}
                                            </p>
                                        </div>

                                        <span className="shrink-0 text-[10px] font-semibold text-[#849084] sm:text-xs">
                                            VS
                                        </span>

                                        <div className="min-w-0 flex-1 text-right">
                                            <p
                                                className={`break-words text-xs font-semibold leading-snug sm:text-sm ${
                                                    match.pemenang === "pemain2"
                                                        ? "text-[#344F39]"
                                                        : "text-[#293D30]"
                                                }`}
                                            >
                                                {match.pemenang === "pemain2" && (
                                                    <Trophy
                                                        size={13}
                                                        className="ml-1 inline text-[#B28A3D] sm:size-[14px]"
                                                    />
                                                )}
                                                {match.pemain2}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-4 space-y-2.5 border-t border-[#E1E6DC] pt-3.5 sm:mt-5 sm:space-y-3 sm:pt-4">
                                        <div className="flex min-w-0 items-start gap-2.5 text-xs text-[#667366] sm:gap-3 sm:text-sm">
                                            <CalendarDays
                                                size={15}
                                                className="mt-0.5 shrink-0 sm:size-4"
                                            />
                                            <span className="min-w-0 break-words">
                                                {match.tanggal}
                                            </span>
                                        </div>

                                        <div className="flex min-w-0 items-start gap-2.5 text-xs text-[#667366] sm:gap-3 sm:text-sm">
                                            <Clock3
                                                size={15}
                                                className="mt-0.5 shrink-0 sm:size-4"
                                            />
                                            <span className="min-w-0 break-words">
                                                {match.waktu}
                                            </span>
                                        </div>

                                        <div className="flex min-w-0 items-start gap-2.5 text-xs text-[#667366] sm:gap-3 sm:text-sm">
                                            <MapPin
                                                size={15}
                                                className="mt-0.5 shrink-0 sm:size-4"
                                            />
                                            <span className="min-w-0 break-words">
                                                {match.court}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-auto border-t border-[#E1E6DC] p-3.5 sm:p-4">
                                    <div className="mb-3 flex items-center justify-between gap-2 text-xs">
                                        <span className="text-[#849084]">
                                            Peran
                                        </span>

                                        <span className="text-right font-medium text-[#426448]">
                                            {peranLabel[match.peran] || match.peran}
                                        </span>
                                    </div>

                                    {match.peran === "wasit_utama" ? (
                                        bolehAkses ? (
                                            <Link
                                                href={`/wasit/live-score/${match.id}`}
                                                className={`flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-medium transition sm:px-4 sm:text-sm ${
                                                    match.status === "Selesai"
                                                        ? "border border-[#C9D6C6] text-[#426448] hover:bg-[#F7F9F6]"
                                                        : "bg-[#426448] text-white hover:bg-[#344F39]"
                                                }`}
                                            >
                                                {match.status === "Selesai"
                                                    ? "Lihat Hasil"
                                                    : match.status === "Berlangsung"
                                                        ? "Kelola Live Score"
                                                        : "Mulai Pertandingan"}

                                                <ChevronRight size={15} />
                                            </Link>
                                        ) : (
                                            <button
                                                disabled
                                                className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg bg-gray-100 px-3 py-2.5 text-xs font-medium text-gray-400 sm:px-4 sm:text-sm"
                                            >
                                                Belum Waktunya
                                                <Clock3 size={15} />
                                            </button>
                                        )
                                    ) : (
                                        <div className="rounded-lg bg-[#F7F9F6] px-3 py-2.5 text-center text-[11px] leading-relaxed text-[#667366] sm:text-xs">
                                            Tidak memiliki akses live score
                                        </div>
                                    )}
                                </div>
                            </article>
                        );
                    })
                ) : (
                    <div className="col-span-full rounded-xl border border-dashed border-[#C9D6C6] bg-white px-4 py-10 text-center sm:px-5 sm:py-12">
                        <Trophy
                            size={24}
                            className="mx-auto text-[#718A70]"
                        />

                        <p className="mt-3 text-sm font-semibold text-[#293D30]">
                            Belum ada pertandingan
                        </p>

                        <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-[#849084] sm:text-sm">
                            Pertandingan yang ditugaskan kepadamu akan muncul di sini.
                        </p>
                    </div>
                )}
            </div>
        </section>
    );
}