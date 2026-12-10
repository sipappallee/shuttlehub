import type { PesertaDraw } from "@/components/admin/draw/DrawBracket";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";

type DrawData = {
    id: number;
    peserta: PesertaDraw[];
    status: "draft" | "published";
};

function getHeaders() {
    return {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token_admin")}`,
    };
}

export async function getDraw(kelasId: string) {
    const response = await fetch(`${API_URL}/draw/${kelasId}`, {
        cache: "no-store",
    });

    if (response.status === 404) return null;

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Gagal mengambil draw.");
    }

    return result.data as DrawData;
}

export async function saveDraw(
    kelasId: string,
    peserta: PesertaDraw[]
) {
    const response = await fetch(`${API_URL}/draw`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
            kelas_turnamen_id: Number(kelasId),
            peserta,
        }),
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Gagal menyimpan draw.");
    }

    return result.data as DrawData;
}

export async function updateDrawStatus(
    id: number,
    status: "draft" | "published"
) {
    const response = await fetch(`${API_URL}/draw/${id}/status`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify({ status }),
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Gagal mengubah status draw.");
    }

    return result.data as DrawData;
}