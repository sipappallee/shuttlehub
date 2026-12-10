const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";

export type TournamentPlayerApi = {
    id: number;
    pendaftaran_id: number;
    kode_pendaftaran: string;
    kelas_turnamen_id: number;
    sektor: string;
    kategori_usia: string | null;
    nama_tampil: string;
    jumlah_pemain: number;
    peserta: {
        id: number;
        player_id: number;
        nama: string;
        nama_panggilan: string;
        gambar_diri: string | null;
        rank: number | null;
        point: number;
        urutan_pemain: number;
    }[];
};

export async function getTournamentPlayers(
    tournamentId: number
): Promise<TournamentPlayerApi[]> {
    const response = await fetch(
        `${API_URL}/turnamen/${tournamentId}/peserta`,
        {
            cache: "no-store",
        }
    );

    if (!response.ok) {
        throw new Error("Gagal mengambil data pemain.");
    }

    const result = await response.json();

    if (!Array.isArray(result.data)) {
        throw new Error("Format data pemain tidak valid.");
    }

    return result.data as TournamentPlayerApi[];
}