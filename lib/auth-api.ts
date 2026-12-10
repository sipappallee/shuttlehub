const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";

export type Pengguna = {
    id: number;
    name: string;
    email: string;
    role: "admin" | "wasit";
    status_akun: "aktif" | "nonaktif";
};

export type PenggunaPayload = {
    name: string;
    email: string;
    password?: string;
    role: "admin" | "wasit";
    status_akun?: "aktif" | "nonaktif";
};

function getToken() {
    return localStorage.getItem("token_admin");
}

export async function getPengguna(): Promise<Pengguna[]> {
    const token = getToken();

    const response = await fetch(`${API_URL}/users`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Gagal mengambil data akun.");
    }

    return result;
}

export async function createPengguna(data: PenggunaPayload) {
    const token = getToken();

    const response = await fetch(`${API_URL}/users`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Gagal menambahkan akun.");
    }

    return result;
}

export async function updatePengguna(
    id: number,
    data: PenggunaPayload
) {
    const token = getToken();

    const response = await fetch(`${API_URL}/users/${id}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Gagal mengubah akun.");
    }

    return result;
}

export async function deletePengguna(id: number) {
    const token = getToken();

    const response = await fetch(`${API_URL}/users/${id}`, {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Gagal menghapus akun.");
    }

    return result;
}