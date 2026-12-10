const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";

export type KelasTurnamenApi = {
    id: number;
    turnamen_id: number;
    sektor:
    | "Tunggal Putra"
    | "Tunggal Putri"
    | "Ganda Putra"
    | "Ganda Putri"
    | "Ganda Campuran";
    kategori_usia: string;
    harga: number;
    kapasitas: number;
};

export type TurnamenApi = {
    id: number;
    slug: string;
    gambar?: string | null;
    nama: string;
    tanggal_mulai: string;
    tanggal_berakhir: string;
    venue: string;
    alamat?: string | null;
    tlp?: string | null;
    email?: string | null;
    start_regist: string;
    end_regist: string;
    status:
    | "akan_datang"
    | "pendaftaran"
    | "pendaftaran_ditutup"
    | "berlangsung"
    | "selesai"
    | "dibatalkan";
    kelas_turnamen: KelasTurnamenApi[];
};

export async function getTournaments(): Promise<TurnamenApi[]> {
    const response = await fetch(`${API_URL}/turnamen`, {
        cache: "no-store",
    });

    if (!response.ok) {
        throw new Error("Gagal mengambil data turnamen.");
    }

    const data: unknown = await response.json();

    if (!Array.isArray(data)) {
        throw new Error("Format data turnamen tidak valid.");
    }

    return data as TurnamenApi[];
}

export async function getTournamentBySlug(
    slug: string
): Promise<TurnamenApi> {
    const tournaments = await getTournaments();

    const tournament = tournaments.find(
        (item) => item.slug === slug
    );

    if (!tournament) {
        throw new Error("Turnamen tidak ditemukan.");
    }

    return tournament;
}

export async function getTournamentById(
    id: number
): Promise<TurnamenApi> {
    const response = await fetch(`${API_URL}/turnamen/${id}`, {
        cache: "no-store",
    });

    if (!response.ok) {
        throw new Error("Gagal mengambil detail turnamen.");
    }

    return response.json();
}

export type UpdateTurnamenPayload = {
    nama?: string;
    slug?: string;
    gambar?: string | null;
    tanggal_mulai?: string;
    tanggal_berakhir?: string;
    start_regist?: string;
    end_regist?: string;
    venue?: string;
    alamat?: string | null;
    tlp?: string | null;
    email?: string | null;
    status?: TurnamenApi["status"];
    kelas_turnamen?: UpdateKelasTurnamenPayload[];
};

export type UpdateKelasTurnamenPayload = {
    id: number;
    sektor: KelasTurnamenApi["sektor"];
    kategori_usia: string;
    harga: number;
    kapasitas: number;
};

export async function updateTournament(
    id: number,
    payload: UpdateTurnamenPayload
): Promise<TurnamenApi> {
    const token = localStorage.getItem("token_admin");

    if (!token) {
        throw new Error("Token login tidak ditemukan. Silakan login kembali.");
    }

    const response = await fetch(`${API_URL}/turnamen/${id}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
    });

    const result = await response.json().catch(() => null);

    if (!response.ok) {
        throw new Error(
            result?.message || "Gagal memperbarui turnamen."
        );
    }

    return result;
}

export async function updateKelasTurnamen(
    turnamenId: number,
    kelasId: number,
    payload: Partial<UpdateKelasTurnamenPayload>
): Promise<KelasTurnamenApi> {
    const token = localStorage.getItem("token_admin");

    if (!token) {
        throw new Error("Token login tidak ditemukan. Silakan login kembali.");
    }

    const response = await fetch(
        `${API_URL}/turnamen/${turnamenId}/kelas-turnamen/${kelasId}`,
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(payload),
        }
    );

    const result = await response.json().catch(() => null);

    if (!response.ok) {
        throw new Error(
            result?.message || "Gagal memperbarui kelas turnamen."
        );
    }

    return result;
}
