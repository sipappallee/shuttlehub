const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";

export type PesertaPayload = {
    urutan_pemain?: number;
    nama_lengkap: string;
    nama_panggilan?: string;
    jenis_kelamin: "L" | "P";
    tempat_lahir?: string;
    tanggal_lahir?: string;
    nik: string;
    alamat?: string;
    nomor_tlp?: string;
    email?: string;
    pendidikan_terakhir?: string;
    nama_klub?: string;
    nama_pelatih?: string;
    nama_ayah?: string;
    pekerjaan_ayah?: string;
    nomor_tlp_ayah?: string;
    nama_ibu?: string;
    pekerjaan_ibu?: string;
    nomor_tlp_ibu?: string;
    riwayat_pertandingan?: string;
    pencapaian_tertinggi?: string;
    foto_akte: string;
    foto_kk: string;
    foto_peserta: string;
};

export type DokumenPeserta =
    | "foto_akte"
    | "foto_kk"
    | "foto_peserta";

export type RegistrationResponse = {
    message: string;
    data: {
        pendaftaran: {
            id: number;
            kode_pendaftaran: string;
        };
        peserta: {
            id: number;
            nama_lengkap: string;
        }[];
    };
};

export async function createRegistration(
    turnamenId: number,
    kelasTurnamenId: number,
    peserta: PesertaPayload[],
): Promise<RegistrationResponse> {
    const response = await fetch(
        `${API_URL}/turnamen/${turnamenId}/pendaftaran`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                kelas_turnamen_id: kelasTurnamenId,
                peserta,
            }),
        },
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(
            result.message || "Gagal membuat pendaftaran.",
        );
    }

    return result;
}

export async function uploadParticipantDocument(
    pendaftaranId: number,
    pesertaId: number,
    tipe: DokumenPeserta,
    file: File,
) {
    const formData = new FormData();

    formData.append("peserta_id", String(pesertaId));
    formData.append("tipe", tipe);
    formData.append("file", file);

    const response = await fetch(
        `${API_URL}/pendaftaran/${pendaftaranId}/upload-dokumen`,
        {
            method: "POST",
            headers: {
                "X-App-Source": "frontend-2",
            },
            body: formData,
        },
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(
            result.message || `Gagal mengunggah ${tipe}.`,
        );
    }

    return result;
}

export type CreatePaymentResponse = {
    message: string;
    data: {
        id: number;
        pendaftaran_id: number;
        metode_pembayaran: string;
        nominal: number;
        bukti_pembayaran?: string;
        status_pembayaran: string;
    };
};

export async function createPayment(
    turnamenId: number,
    pendaftaranId: number,
    metodePembayaran: string,
): Promise<CreatePaymentResponse> {
    const response = await fetch(
        `${API_URL}/turnamen/${turnamenId}/pembayaran`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                pendaftaran_id: pendaftaranId,
                metode_pembayaran: metodePembayaran,
            }),
        },
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(
            result.message || "Gagal membuat pembayaran.",
        );
    }

    return result;
}

export async function uploadPaymentProof(
    turnamenId: number,
    pembayaranId: number,
    file: File,
) {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(
        `${API_URL}/turnamen/${turnamenId}/pembayaran/${pembayaranId}/upload-bukti`,
        {
            method: "POST",
            headers: {
                "X-App-Source": "frontend-2",
            },
            body: formData,
        },
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(
            result.message || "Gagal mengunggah bukti pembayaran.",
        );
    }

    return result;
}

export type RegistrationStatus =
    | "pending"
    | "confirmed"
    | "rejected";

export type PaymentStatus =
    | "pending"
    | "verified"
    | "rejected";

export type RegistrationItem = {
    id: number;
    kode_pendaftaran: string;
    tanggal_daftar: string;
    total_biaya: number;
    turnamen_nama?: string;
    status_pendaftaran: RegistrationStatus;

    kelas_turnamen_id: {
        id: number;
        sektor: string;
        kategori_usia: string;
        harga: number;
    };

    peserta_pendaftaran: {
        id: number;
        nama_lengkap: string;
        nama_panggilan?: string;
        urutan_pemain: number;
        nik?: string;
    }[];

    pembayaran?: {
        id: number;
        metode_pembayaran: string;
        nominal: number;
        status_pembayaran: PaymentStatus;
        bukti_pembayaran?: string;
    }[];
};


export type RegistrationDetail = Omit<
    RegistrationItem,
    "peserta_pendaftaran"
> & {
    turnamen_id: {
        id: number;
        nama: string;
        tanggal_mulai: string;
        tanggal_berakhir: string;
        venue: string;
        alamat?: string;
    };

    peserta_pendaftaran: {
        id: number;
        nama_lengkap: string;
        nama_panggilan?: string;
        urutan_pemain: number;
        jenis_kelamin?: "L" | "P";
        tempat_lahir?: string;
        tanggal_lahir?: string;
        nik?: string;
        alamat?: string;
        nomor_tlp?: string;
        email?: string;
        pendidikan_terakhir?: string;
        nama_klub?: string;
        nama_pelatih?: string;
        nama_ayah?: string;
        pekerjaan_ayah?: string;
        nomor_tlp_ayah?: string;
        nama_ibu?: string;
        pekerjaan_ibu?: string;
        nomor_tlp_ibu?: string;
        riwayat_pertandingan?: string;
        pencapaian_tertinggi?: string;
        foto_akte?: string;
        foto_kk?: string;
        foto_peserta?: string;
    }[];
};


export type RegistrationDetailResponse = {
    message: string;
    data: RegistrationDetail;
};

export type RegistrationListResponse = {
    message: string;
    data: RegistrationItem[];
    meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
};

export async function getRegistrations(
    turnamenId: number,
    page = 1,
    limit = 10,
    token?: string,
): Promise<RegistrationListResponse> {
    const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
    });

    const response = await fetch(
        `${API_URL}/turnamen/${turnamenId}/pendaftaran?${params}`,
        {
            headers: token
                ? { Authorization: `Bearer ${token}` }
                : {},
            cache: "no-store",
        },
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(
            result.message || "Gagal mengambil data pendaftaran.",
        );
    }

    return result;
}

export async function getRegistrationById(
    id: number,
    token?: string,
): Promise<RegistrationDetailResponse> {
    const response = await fetch(
        `${API_URL}/pendaftaran/${id}`,
        {
            headers: token
                ? { Authorization: `Bearer ${token}` }
                : {},
            cache: "no-store",
        },
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(
            result.message || "Gagal mengambil detail pendaftaran.",
        );
    }

    return result;
}

export async function deleteRegistration(
    id: number,
    token?: string,
) {
    const authToken =
        token || (typeof window !== "undefined"
            ? localStorage.getItem("token_admin")
            : null);

    const response = await fetch(`${API_URL}/pendaftaran/${id}`, {
        method: "DELETE",
        headers: authToken
            ? { Authorization: `Bearer ${authToken}` }
            : {},
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(
            result.message || "Gagal menghapus pendaftaran.",
        );
    }

    return result;
}