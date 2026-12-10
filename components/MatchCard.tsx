import type { MatchInfo } from "@/lib/player-api";
import { Calendar } from "lucide-react";

type Props = {
  match: MatchInfo;
  showScore?: boolean;
};

export default function MatchCard({ match, showScore = true }: Props) {
  const statusLabel: Record<string, string> = {
    belum_dimulai: "Akan Datang",
    berlangsung: "Sedang Berlangsung",
    selesai: "Selesai",
  };

  return (
    <div className="overflow-hidden rounded-xl border border-[#e1e8e2] bg-white shadow-sm transition-all duration-200 hover:border-[#b8cbb9] hover:shadow-md">
      <div className="border-b border-[#edf1ed] px-4 py-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-xs font-semibold text-[#344035]">
              {match.tournament}
            </h3>

            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-medium text-[#647168]">
                {match.round}
              </span>

              <span className="h-1 w-1 rounded-full bg-[#b7c2b9]" />

              <span className="text-[10px] text-[#849087]">
                {match.category}
              </span>
            </div>
          </div>

          <div className="shrink-0 text-right">
            <span
              className={`inline-flex rounded-full px-2.5 py-1 text-[9px] font-semibold ${
                match.status_pertandingan === "berlangsung"
                  ? "bg-[#e5f3e8] text-[#347346]"
                  : match.status_pertandingan === "selesai"
                    ? "bg-[#eaf0eb] text-[#496b50]"
                    : "bg-[#fff5dc] text-[#a66b16]"
              }`}
            >
              {statusLabel[match.status_pertandingan || ""] || "Akan Datang"}
            </span>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-1.5 text-[10px] text-[#7b887e]">
          <Calendar size={12} />
          <span>{match.date}</span>
        </div>
      </div>

      <div className="space-y-2.5 p-3">
        {match.players.map((player, index) => (
          <div
            key={index}
            className="flex min-h-[52px] items-center gap-3 rounded-lg border border-[#edf1ed] bg-[#fafcfa] px-3 py-2"
          >
            <div className="min-w-0 flex-1">
              <span className="block truncate text-xs font-semibold text-[#344035]">
                {player.name}
              </span>
            </div>

            {showScore && (
              <div className="flex min-w-12 shrink-0 items-center justify-end gap-3 text-sm font-semibold text-[#344035]">
                {player.sets.map((score, scoreIndex) => (
                  <span key={scoreIndex}>{score}</span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
