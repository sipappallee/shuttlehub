
import { notFound } from "next/navigation";
import DetailPlayerHero from "@/components/DetailPlayerHero";
import MatchCard from "@/components/MatchCard";
import TournamentTable from "@/components/PlayersTournamentTable";
import type { Player, MatchInfo } from "@/lib/player-api";
import Navbar from "@/components/navbar";
import Footer from "@/components/Footer";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";

type RiwayatTurnamenApi = {
  pendaftaran_id: number;
  nama_turnamen: string;
  tanggal_mulai: string | null;
  tanggal_berakhir: string | null;
  tanggal_daftar: string | null;
  status_pendaftaran: string;
  sektor: string;
};

type PlayerApi = {
  id: number;
  nama: string;
  gambar_diri: string | null;
  sektor: string;
  rank: number | null;
  point: number;
  pendaftaran_id: number | null;
  urutan_pemain?: number;
  riwayat_turnamen?: RiwayatTurnamenApi | null;
};

type KelasTurnamenApi = {
  id: number;
  sektor?: string;
  kategori_usia?: string;
};

type MatchApi = {
  id: number;
  peserta1_pendaftaran_id: number;
  peserta2_pendaftaran_id: number;
  pemenang_pendaftaran_id: number | null;
  babak: string;
  tanggal_pertandingan?: string;
  waktu_pertandingan?: string;
  status_pertandingan: string;
  status_publikasi?: string;
  kelas_turnamen_id: KelasTurnamenApi | number;
  turnamen?: {
    id: number;
    nama?: string;
    nama_turnamen?: string;
    status?: string;
  };
  game_pertandingan?: {
    skor_peserta1: number;
    skor_peserta2: number;
  }[];
};

type Props = {
  params: Promise<{ id: string }>;
};

type RankingEntry = {
  memberIds: number[];
  rank: number;
  points: number;
};

const categories = [
  "Tunggal Putra",
  "Tunggal Putri",
  "Ganda Putra",
  "Ganda Putri",
  "Ganda Campuran",
];

function getFotoUrl(foto: string | null) {
  if (!foto) return "/foto/player.jpg";

  const path = foto.replace(
    "/dokumen-peserta/",
    "/foto-peserta/"
  );

  if (path.startsWith("http")) return path;

  return `${API_URL}${path}`;
}

function getRankingEntries(data: PlayerApi[]): RankingEntry[] {
  const groups = new Map<string, PlayerApi[]>();

  data.forEach((item) => {
    const isDoubles =
      item.sektor.startsWith("Ganda") &&
      item.pendaftaran_id !== null;

    const key = isDoubles
      ? `${item.pendaftaran_id}-${item.sektor}`
      : `player-${item.id}`;

    const group = groups.get(key) || [];
    group.push(item);
    groups.set(key, group);
  });

  const entries: RankingEntry[] = [];

  groups.forEach((group) => {
    entries.push({
      memberIds: group.map((item) => item.id),
      rank: 0,
      points: group[0].point,
    });
  });

  categories.forEach((category) => {
    const players = entries
      .filter((entry) => {
        const player = data.find(
          (item) => item.id === entry.memberIds[0]
        );

        return player?.sektor === category;
      })
      .sort((a, b) => b.points - a.points);

    let rank = 0;
    let previousPoints: number | null = null;

    players.forEach((entry, index) => {
      if (entry.points !== previousPoints) {
        rank = index + 1;
        previousPoints = entry.points;
      }

      entry.rank = rank;
    });
  });

  return entries;
}

function getRegistrationName(
  data: PlayerApi[],
  registrationId: number
) {
  const players = data
    .filter(
      (item) => item.pendaftaran_id === registrationId
    )
    .sort(
      (a, b) =>
        (a.urutan_pemain ?? 0) - (b.urutan_pemain ?? 0)
    );

  return (
    players.map((item) => item.nama).join(" & ") ||
    "Menunggu peserta"
  );
}

function getRoundWeight(babak: string) {
  const value = babak.toLowerCase().trim();

  if (value === "final") return 5;
  if (value.includes("semi")) return 4;

  if (
    value.includes("quarter") ||
    value.includes("perempat")
  ) {
    return 3;
  }

  if (value.includes("16")) return 2;
  if (value.includes("32")) return 1;
  if (value.includes("64")) return 0;

  return -1;
}

function getPosition(
  matches: MatchApi[],
  registrationId: number
) {
  if (matches.length === 0) return "-";

  const highestMatch = [...matches].sort((a, b) => {
    return (
      getRoundWeight(b.babak) -
      getRoundWeight(a.babak) ||
      b.id - a.id
    );
  })[0];

  const weight = getRoundWeight(highestMatch.babak);

  if (weight === 5) {
    return highestMatch.pemenang_pendaftaran_id === registrationId
      ? "Juara 1"
      : "Juara 2";
  }

  if (weight === 4) return "Semifinal";
  if (weight === 3) return "Perempat Final";
  if (weight === 2) return "16 Besar";
  if (weight === 1) return "32 Besar";
  if (weight === 0) return "64 Besar";

  return highestMatch.babak;
}

function getTournamentHistory(
  data: PlayerApi[],
  selectedPlayer: PlayerApi,
  selectedGroup: PlayerApi[],
  allMatches: MatchApi[]
): Player["tournamentHistory"] {
  const isDoubles = selectedPlayer.sektor.startsWith("Ganda");

  const selectedIds = selectedGroup
    .map((item) => item.id)
    .sort((a, b) => a - b);

  const registrations = new Map<number, PlayerApi[]>();

  data.forEach((item) => {
    if (
      item.pendaftaran_id === null ||
      item.sektor !== selectedPlayer.sektor
    ) {
      return;
    }

    const group = registrations.get(item.pendaftaran_id) || [];

    group.push(item);
    registrations.set(item.pendaftaran_id, group);
  });

  const history = Array.from(registrations.entries())
    .filter(([, group]) => {
      const confirmed = group.every(
        (item) =>
          item.riwayat_turnamen?.status_pendaftaran === "confirmed"
      );

      if (!confirmed) return false;

      if (!isDoubles) {
        return group.some(
          (item) => item.id === selectedPlayer.id
        );
      }

      const memberIds = group
        .map((item) => item.id)
        .sort((a, b) => a - b);

      return memberIds.join(",") === selectedIds.join(",");
    })
    .map(([registrationId, group]) => {
      const riwayat = group[0].riwayat_turnamen;

      if (!riwayat) return null;

      const registrationMatches = allMatches.filter((match) => {
        const isParticipant =
          match.peserta1_pendaftaran_id === registrationId ||
          match.peserta2_pendaftaran_id === registrationId;

        const tournamentName =
          match.turnamen?.nama ||
          match.turnamen?.nama_turnamen;

        return (
          isParticipant &&
          tournamentName === riwayat.nama_turnamen
        );
      });

      const completedMatches = registrationMatches.filter(
        (match) =>
          match.status_pertandingan === "selesai" &&
          match.pemenang_pendaftaran_id !== null
      );

      const latestMatch = [...completedMatches].sort((a, b) => {
        return (
          getRoundWeight(b.babak) -
          getRoundWeight(a.babak) ||
          b.id - a.id
        );
      })[0];

      let result: "Menang" | "Kalah" | "Belum ada hasil" =
        "Belum ada hasil";

      if (latestMatch) {
        result =
          latestMatch.pemenang_pendaftaran_id === registrationId
            ? "Menang"
            : "Kalah";
      }

      const tanggalMulai = riwayat.tanggal_mulai
        ? new Date(riwayat.tanggal_mulai)
        : null;

      const tanggalBerakhir = riwayat.tanggal_berakhir
        ? new Date(riwayat.tanggal_berakhir)
        : null;

      const formatTanggal = (date: Date) =>
        date.toLocaleDateString("id-ID", {
          day: "numeric",
          month: "short",
          year: "numeric",
        });

      const date =
        tanggalMulai && tanggalBerakhir
          ? `${formatTanggal(tanggalMulai)} - ${formatTanggal(tanggalBerakhir)}`
          : tanggalMulai
            ? formatTanggal(tanggalMulai)
            : "-";

      return {
        id: String(registrationId),
        tournament: riwayat.nama_turnamen,
        date,
        year: tanggalMulai?.getFullYear() ?? 0,
        result,
        lastPosition: getPosition(
          completedMatches,
          registrationId
        ),
      };
    })
    .filter((item) => item !== null);

  return history.sort((a, b) => b.year - a.year);
}

async function getPlayerDetail(
  id: string
): Promise<Player | null> {
  try {
    const playerResponse = await fetch(`${API_URL}/players`, {
      cache: "no-store",
    });

    if (!playerResponse.ok) {
      throw new Error("Gagal mengambil data pemain");
    }

    const playerResult = await playerResponse.json();
    const data: PlayerApi[] = playerResult.data || [];

    const selectedPlayer = data.find(
      (item) => String(item.id) === id
    );

    if (!selectedPlayer) return null;

    const isDoubles =
      selectedPlayer.sektor.startsWith("Ganda") &&
      selectedPlayer.pendaftaran_id !== null;

    const group = isDoubles
      ? data
        .filter(
          (item) =>
            item.pendaftaran_id === selectedPlayer.pendaftaran_id &&
            item.sektor === selectedPlayer.sektor
        )
        .sort(
          (a, b) =>
            (a.urutan_pemain ?? 0) -
            (b.urutan_pemain ?? 0)
        )
      : [selectedPlayer];

    const rankingEntries = getRankingEntries(data);

    const selectedEntry = rankingEntries.find((entry) =>
      entry.memberIds.includes(selectedPlayer.id)
    );

    console.log("Pemain terpilih:", selectedPlayer);
    console.log("Data ranking:", rankingEntries);
    console.log("Ranking pemain:", selectedEntry);

    const matchResponse = await fetch(
      `${API_URL}/pertandingan?status_publikasi=published`,
      {
        cache: "no-store",
      }
    );

    if (!matchResponse.ok) {
      throw new Error("Gagal mengambil pertandingan");
    }

    const matchResult = await matchResponse.json();
    const allMatches: MatchApi[] = matchResult.data || [];

    const tournamentHistory = getTournamentHistory(
      data,
      selectedPlayer,
      group,
      allMatches
    );

    const registrationId = selectedPlayer.pendaftaran_id;

    const playerMatches =
      registrationId !== null
        ? allMatches.filter(
          (match) =>
            match.peserta1_pendaftaran_id === registrationId ||
            match.peserta2_pendaftaran_id === registrationId
        )
        : [];

    const sortedMatches = [...playerMatches].sort((a, b) => {
      const dateA =
        `${a.tanggal_pertandingan || ""} ${a.waktu_pertandingan || ""}`;

      const dateB =
        `${b.tanggal_pertandingan || ""} ${b.waktu_pertandingan || ""}`;

      return dateA.localeCompare(dateB) || a.id - b.id;
    });

    const upcomingMatch = sortedMatches.find(
      (match) =>
        match.status_pertandingan === "belum_dimulai" ||
        match.status_pertandingan === "berlangsung"
    );

    const previousMatch = [...sortedMatches]
      .reverse()
      .find(
        (match) => match.status_pertandingan === "selesai"
      );

    const convertMatch = async (
      match?: MatchApi
    ): Promise<MatchInfo | undefined> => {
      if (!match) return undefined;

      let detail = match;

      const detailResponse = await fetch(
        `${API_URL}/pertandingan/${match.id}`,
        {
          cache: "no-store",
        }
      );

      if (detailResponse.ok) {
        const detailResult = await detailResponse.json();
        detail = detailResult.data || match;
      }

      const kelas =
        typeof detail.kelas_turnamen_id === "object"
          ? detail.kelas_turnamen_id
          : null;

      const games = detail.game_pertandingan || [];

      const getScores = (playerNumber: 1 | 2) =>
        games.map((game) =>
          playerNumber === 1
            ? game.skor_peserta1
            : game.skor_peserta2
        );

      const tanggal = detail.tanggal_pertandingan
        ? new Date(detail.tanggal_pertandingan).toLocaleDateString(
          "id-ID",
          {
            day: "numeric",
            month: "short",
            year: "numeric",
          }
        )
        : "Tanggal belum ditentukan";

      const waktu = detail.waktu_pertandingan
        ? ` - Pukul ${detail.waktu_pertandingan.slice(0, 5)} WIB`
        : "";

      const namaTurnamen =
        detail.turnamen?.nama ||
        detail.turnamen?.nama_turnamen ||
        "Turnamen ShuttleHub";

      return {
        tournament: namaTurnamen,
        date: tanggal + waktu,
        round: detail.babak || "Pertandingan",
        category: kelas?.sektor || selectedPlayer.sektor,
        status_pertandingan: detail.status_pertandingan,
        players: [
          {
            name: getRegistrationName(
              data,
              detail.peserta1_pendaftaran_id
            ),
            countryCode: "INA",
            sets: getScores(1),
          },
          {
            name: getRegistrationName(
              data,
              detail.peserta2_pendaftaran_id
            ),
            countryCode: "INA",
            sets: getScores(2),
          },
        ],
      };
    };

    const [nextMatch, previousMatchInfo] = await Promise.all([
      convertMatch(upcomingMatch),
      convertMatch(previousMatch),
    ]);

    return {
      id: String(selectedPlayer.id),
      name: group.map((item) => item.nama).join(" & "),
      eventCategory: selectedPlayer.sektor,
      country: "Indonesia",
      countryFlag: "/foto/flag/indonesiaFlag.jpg",
      image: getFotoUrl(group[0].gambar_diri),
      image2: group[1]
        ? getFotoUrl(group[1].gambar_diri)
        : undefined,
      rank: selectedEntry?.rank,
      points: selectedEntry?.points ?? selectedPlayer.point,
      nextMatch,
      previousMatch: previousMatchInfo,
      tournamentHistory,
    };
  } catch (error) {
    console.error("Gagal mengambil detail pemain:", error);
    return null;
  }
}

export default async function PlayerDetailPage({
  params,
}: Props) {
  const { id } = await params;
  const player = await getPlayerDetail(id);

  if (!player) {
    notFound();
  }

  const matches = [
    {
      label: "Pertandingan Berikutnya",
      data: player.nextMatch,
      emptyText: "Tidak ada pertandingan.",
      showScore: false,
    },
    {
      label: "Pertandingan Sebelumnya",
      data: player.previousMatch,
      emptyText: "Tidak ada pertandingan.",
      showScore: true,
    },
  ];

  return (
    <main>
      <Navbar />

      <DetailPlayerHero player={player} />

      <section className="mx-auto max-w-6xl px-6 py-12">
        <h2 className="mb-6 border-b border-[#cfd5d0] pb-2 text-2xl font-bold text-[#2f3935]">
          Ringkasan
        </h2>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
          {matches.map((item) => (
            <div key={item.label}>
              <h3 className="mb-3 text-center font-semibold text-[#2f3935]">
                {item.label}
              </h3>

              {item.data ? (
                <MatchCard
                  match={item.data}
                  showScore={item.showScore}
                />
              ) : (
                <p className="text-center text-sm text-gray-400">
                  {item.emptyText}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-16">
        <TournamentTable
          records={player.tournamentHistory ?? []}
        />
      </section>

      <Footer />
    </main>
  );
}