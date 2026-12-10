const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";

export type RiwayatTurnamenApi = {
    pendaftaran_id: number;
    nama_turnamen: string;
    tanggal_mulai: string | null;
    tanggal_berakhir: string | null;
    tanggal_daftar: string | null;
    status_pendaftaran: string;
    sektor: string;
};

export type PlayerApi = {
    id: number;
    nama: string;
    nik: string;
    gambar_diri: string | null;
    sektor: string;
    rank: number | null;
    point: number;
    pendaftaran_id: number | null;
    urutan_pemain?: number;
    riwayat_turnamen?: RiwayatTurnamenApi | null;
};

export interface MatchScoreRow {
    name: string;
    countryCode: string;
    sets: number[];
}

export interface MatchInfo {
    tournament: string;
    date: string;
    round: string;
    category: string;
    status_pertandingan?: string;
    players: MatchScoreRow[];
}

export interface TournamentRecord {
    id: string;
    tournament: string;
    date: string;
    year: number;
    result: "Menang" | "Kalah" | "Belum ada hasil";
    lastPosition: string;
}

export interface Player {
    id: string;
    name: string;
    eventCategory: string;
    country: string;
    countryFlag: string;
    image: string;
    image2?: string;
    rank?: number;
    points?: number;
    nextMatch?: MatchInfo;
    previousMatch?: MatchInfo;
    tournamentHistory?: TournamentRecord[];
    tournamentCount?: number;
}

export const eventCategory = [
    "Semua Sektor",
    "Tunggal Putra",
    "Tunggal Putri",
    "Ganda Putra",
    "Ganda Putri",
    "Ganda Campuran",
];

export async function getPlayers(): Promise<PlayerApi[]> {
    const token =
        typeof window !== "undefined"
            ? localStorage.getItem("token_admin")
            : null;

    const response = await fetch(`${API_URL}/players`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
    });

    if (!response.ok) {
        throw new Error("Gagal mengambil data pemain");
    }

    const result = await response.json();

    return result.data;
}