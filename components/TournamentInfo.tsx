import type { TurnamenApi } from "@/lib/turnamen-api";

type Props = {
    tournament: TurnamenApi;
};

function formatDate(date?: string | null) {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Jakarta",
    });
}

export default function TournamentInfo({ tournament }: Props) {
    return (
        <section className="overflow-hidden rounded-xl border border-[#e5ebe5] bg-white shadow-sm">
            <div className="grid gap-6 p-4 sm:grid-cols-2 sm:p-5">
                <div>
                    <h3 className="mb-4 text-xs font-bold text-[#344035]">
                        DETAIL TURNAMEN
                    </h3>

                    <div className="space-y-4 text-xs">
                        <div>
                            <p className="mb-1 text-gray-500">Nama Turnamen</p>
                            <p className="font-medium text-[#344035]">
                                {tournament.nama || "-"}
                            </p>
                        </div>

                        <div>
                            <p className="mb-1 text-gray-500">Tanggal Turnamen</p>
                            <p className="font-medium text-[#344035]">
                                {formatDate(tournament.tanggal_mulai)} -{" "}
                                {formatDate(tournament.tanggal_berakhir)}
                            </p>
                        </div>

                        <div>
                            <p className="mb-1 text-gray-500">Alamat</p>
                            <p className="font-medium text-[#344035]">
                                {tournament.alamat || "-"}
                            </p>
                        </div>

                        <div>
                            <p className="mb-1 text-gray-500">Tempat</p>
                            <p className="font-medium text-[#344035]">
                                {tournament.venue || "-"}
                            </p>
                        </div>

                        <div>
                            <p className="mb-1 text-gray-500">Nomor Kontak</p>
                            <p className="font-medium text-[#344035]">
                                {tournament.tlp || "-"}
                            </p>
                        </div>

                        <div>
                            <p className="mb-1 text-gray-500">Email</p>
                            <p className="font-medium text-[#344035]">
                                {tournament.email || "-"}
                            </p>
                        </div>
                    </div>
                </div>

                <div>
                    <h3 className="mb-4 text-xs font-bold text-[#344035]">
                        JADWAL PENDAFTARAN
                    </h3>

                    <div className="space-y-4 text-xs">
                        <div>
                            <p className="mb-1 text-gray-500">
                                Pembukaan Pendaftaran
                            </p>
                            <p className="font-medium text-[#344035]">
                                {formatDate(tournament.start_regist)}
                            </p>
                        </div>

                        <div>
                            <p className="mb-1 text-gray-500">
                                Penutupan Pendaftaran
                            </p>
                            <p className="font-medium text-[#344035]">
                                {formatDate(tournament.end_regist)}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}