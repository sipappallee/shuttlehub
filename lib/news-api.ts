export const kategori = [
    "Semua Berita",
    "Turnamen",
    "Atlet",
    "Kiat dan Teknik",
];

export const categoryStyles: Record<string, string> = {
    turnamen: "bg-[#eaf3ec] text-[#3c6e48]",
    atlet: "bg-[#eef2fb] text-[#3452a3]",
    "kiat dan teknik": "bg-[#fdf1e3] text-[#a8631c]",
};


export type NewsArticle = {
    id: number | string;
    slug: string;
    title: string;
    category: string;
    image: string;
    date: string;
    description: string;
    content: string[];
};

type BackendArticle = {
    id: number | string;
    slug: string;
    judul: string;
    deskripsi: string;
    kategori: string;
    gambar?: string;
    publish_at?: string | null;
};

type BackendNewsResponse = {
    data: BackendArticle[];
    page: number;
    limit: number;
    total: number;
    totalPages: number;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL;

function getImageUrl(gambar?: string) {
    if (!gambar) {
        return "/foto/badmin.png";
    }

    if (gambar.startsWith("http")) {
        return gambar;
    }

    return `${API_URL?.replace(/\/$/, "")}${gambar.startsWith("/") ? "" : "/"}${gambar}`;
}

function mapArticle(item: BackendArticle): NewsArticle {
    const categoryMap: Record<string, string> = {
        turnamen: "Turnamen",
        atlet: "Atlet",
        "kiat dan teknik": "Kiat dan Teknik",
    };

    return {
        id: item.id,
        slug: item.slug,
        title: item.judul,
        category:
            categoryMap[item.kategori.trim().toLowerCase()] ??
            item.kategori,
        image: getImageUrl(item.gambar),
        date: item.publish_at
            ? new Date(item.publish_at).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
            })
            : "",
        description: item.deskripsi,
        content: item.deskripsi
            .split(/\n+/)
            .map((paragraph) => paragraph.trim())
            .filter(Boolean),
    };
}

export async function getNews(): Promise<NewsArticle[]> {
    if (!API_URL) {
        throw new Error("NEXT_PUBLIC_API_URL belum diatur.");
    }

    const response = await fetch(`${API_URL}/articles`, {
        cache: "no-store",
    });

    if (!response.ok) {
        throw new Error(`Gagal mengambil berita (${response.status})`);
    }

    const result: BackendNewsResponse = await response.json();

    return result.data.map(mapArticle);
}

export async function getNewsBySlug(
    slug: string
): Promise<NewsArticle | null> {
    if (!API_URL) {
        throw new Error("NEXT_PUBLIC_API_URL belum diatur.");
    }

    const response = await fetch(
        `${API_URL}/articles/slug/${encodeURIComponent(slug)}`,
        {
            cache: "no-store",
        }
    );

    if (response.status === 404) {
        return null;
    }

    if (!response.ok) {
        throw new Error(
            `Gagal mengambil detail berita (${response.status})`
        );
    }

    const data: BackendArticle = await response.json();

    return mapArticle(data);
}

export type AdminArtikel = {
    id: number;
    judul: string;
    kategori: string;
    gambar: string;
    tanggal: string;
    status: "Draft" | "Dipublikasikan";
};

export async function getAdminArticles(
    token: string
): Promise<AdminArtikel[]> {
    if (!API_URL) {
        throw new Error("NEXT_PUBLIC_API_URL belum diatur.");
    }

    const response = await fetch(`${API_URL}/admin/articles`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
    });

    if (!response.ok) {
        throw new Error("Gagal mengambil data artikel admin.");
    }

    const result = await response.json();

    return result.data.map((item: BackendArticle) => ({
        id: Number(item.id),
        judul: item.judul,
        kategori: item.kategori,
        gambar: item.gambar || "",
        tanggal: item.publish_at
            ? new Date(item.publish_at).toLocaleDateString("id-ID")
            : "-",
        status: item.publish_at ? "Dipublikasikan" : "Draft",
    }));
}
