import Image from "next/image";
import Link from "next/link";
import { MoveRight } from "lucide-react";
import type { TurnamenApi } from "@/lib/turnamen-api";

type Props = {
    tournament: TurnamenApi;
};

export default function TournamentDetailHero({ tournament }: Props) {
    const isOngoing = tournament.status === "berlangsung";
    const isRegistrationOpen =
        new Date() >= new Date(tournament.start_regist) &&
        new Date() <= new Date(tournament.end_regist) &&
        tournament.status !== "selesai";

    const statusLabels: Record<string, string> = {
        akan_datang: "Akan Datang",
        berlangsung: "Berlangsung",
        pendaftaran: "Pendaftaran",
        selesai: "Selesai",
    };

    const statusLabel = statusLabels[tournament.status] ?? "Status Tidak Diketahui";

    return (
        <section className="relative min-h-[300px] w-full overflow-hidden sm:min-h-[380px] lg:min-h-[450px]">
            <div className="absolute inset-0">
                <Image
                    src="/foto/turnamen.jpg"
                    alt="Badminton tournament"
                    fill
                    priority
                    sizes="100vw"
                    className="object-cover object-center"
                />
            </div>

            <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/55 to-black/10" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/10" />

            <div className="relative z-10 mx-auto flex min-h-[300px] max-w-7xl items-center px-5 py-20 sm:min-h-[380px] sm:px-8 lg:min-h-[450px] lg:px-12">
                <div className="max-w-2xl text-white">
                    <h1 className="text-2xl font-bold leading-tight tracking-tight sm:text-3xl md:text-5xl">
                        {tournament.nama}
                    </h1>

                    <p className="mt-5 max-w-lg text-sm leading-6 text-white/75 sm:text-base sm:leading-7">
                        {tournament.venue}
                        {tournament.alamat ? `, ${tournament.alamat}` : ""}
                    </p>

                    {isOngoing ? (
                        <Link
                            href={`/tournament/${tournament.slug}/live-score`}
                            className="mt-7 inline-flex items-center gap-2 rounded-full bg-red-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-600"
                        >
                            LIVE SCORE
                            <MoveRight size={16} />
                        </Link>
                    ) : (
                        <div className="mt-7 flex flex-wrap items-center gap-3">
                            <span className="inline-flex items-center rounded-full border border-white/20 bg-white/90 px-4 py-3 text-sm font-semibold text-[#14251D]">
                                {statusLabel}
                            </span>

                            {isRegistrationOpen && (
                                <Link
                                    href={`/pendaftaran/${tournament.slug}`}
                                    className="inline-flex items-center gap-2 rounded-full bg-[#ABE0AF] px-5 py-3 text-sm font-semibold text-[#14251D] shadow-sm transition-all duration-200 hover:bg-[#B1D3B9] hover:shadow-md"
                                >
                                    Register Now
                                    <MoveRight size={16} />
                                </Link>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}