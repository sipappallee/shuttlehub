"use client";

type Category = {
    nama: string;
    kode: string;
};

type Props = {
    categories: Category[];
    activeCategory: string;
    onChange: (category: string) => void;
};

export default function CategoryTabs({
    categories,
    activeCategory,
    onChange,
}: Props) {
    return (
        <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5 lg:gap-5">
            {categories.map((item) => (
                <button
                    key={item.kode}
                    onClick={() => onChange(item.nama)}
                    className={`rounded-lg border px-3 py-3 text-sm transition-colors sm:px-4 ${activeCategory === item.nama
                            ? "border-[#bfc9c1] bg-[#eef5ef] text-[#344035]"
                            : "border-[#d5d5d5] bg-white text-[#6b7280] hover:bg-gray-50"
                        }`}
                >
                    {item.nama}
                </button>
            ))}
        </div>
    );
}