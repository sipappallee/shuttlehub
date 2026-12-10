import type { Player } from "@/lib/player-api";

type Props = {
    title?: string;
    players: Player[];
};

export default function TablePlayer({ title, players }: Props) {
    return (
        <div className="overflow-hidden rounded-xl bg-white">
            {title && (
                <div className="border-b border-[#edf1ed] px-5 py-4">
                    <h3 className="text-sm font-semibold text-[#344239]">
                        {title}
                    </h3>
                </div>
            )}

            <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left text-sm">
                    <thead>
                        <tr className="border-b border-[#edf1ed] bg-[#f8faf8] text-xs uppercase tracking-wide text-[#829087]">
                            <th className="w-24 px-5 py-4 text-center font-semibold">
                                Peringkat
                            </th>
                            <th className="px-5 py-4 font-semibold">
                                Pemain
                            </th>
                            <th className="px-5 py-4 font-semibold">
                                Negara
                            </th>
                            <th className="px-5 py-4 text-center font-semibold">
                                Poin
                            </th>
                            <th className="px-5 py-4 text-center font-semibold">
                                Turnamen
                            </th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-[#edf1ed]">
                        {players.map((player, index) => {
                            const rank = player.rank ?? index + 1;

                            return (
                                <tr
                                    key={player.id}
                                    className="transition-colors hover:bg-[#fafcf9]"
                                >
                                    <td className="px-5 py-4 text-center">
                                        <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-lg bg-[#edf4ee] px-2 text-sm font-semibold text-[#426b49]">
                                            #{rank}
                                        </span>
                                    </td>

                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-3">
                                            <img
                                                src={player.image}
                                                alt={player.name}
                                                className="h-10 w-10 shrink-0 rounded-full border border-[#e5ebe6] object-cover"
                                            />

                                            <span className="font-semibold text-[#344239]">
                                                {player.name}
                                            </span>
                                        </div>
                                    </td>

                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-2">
                                            <img
                                                src={player.countryFlag}
                                                alt={player.country}
                                                className="h-4 w-6 rounded-sm object-cover"
                                            />
                                            <span className="text-[#718077]">
                                                {player.country}
                                            </span>
                                        </div>
                                    </td>

                                    <td className="px-5 py-4 text-center">
                                        <span className="font-semibold tabular-nums text-[#344239]">
                                            {player.points?.toLocaleString("id-ID") ?? "-"}
                                        </span>
                                    </td>

                                    <td className="px-5 py-4 text-center">
                                        <span className="text-[#718077]">
                                            {player.tournamentCount ?? 0}
                                        </span>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {players.length === 0 && (
                <div className="px-5 py-12 text-center">
                    <p className="text-sm font-medium text-[#526157]">
                        Pemain belum tersedia
                    </p>
                    <p className="mt-1 text-xs text-[#9aa69d]">
                        Belum ada pemain dalam kategori ini.
                    </p>
                </div>
            )}
        </div>
    );
}