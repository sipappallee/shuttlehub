import { ChevronLeft, ChevronRight } from "lucide-react";

type PaginationProps = {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
};

export default function Pagination({
    currentPage,
    totalPages,
    onPageChange,
}: PaginationProps) {
    const getPages = () => {
        if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i + 1);
        if (currentPage <= 3) return [1, 2, 3, 4, totalPages];
        if (currentPage >= totalPages - 2) return [1, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
        return [1, currentPage - 1, currentPage, currentPage + 1, totalPages];
    };

    const pages = getPages();

    return (
        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-3">
            <button
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                aria-label="Halaman sebelumnya"
                className="flex h-9 w-9 items-center justify-center text-[#2f3d37] disabled:text-gray-300 sm:h-12 sm:w-12"
            >
                <ChevronLeft size={20} />
            </button>

            {pages.map((page, index) => (
                <div key={page} className="flex items-center gap-1.5 sm:gap-3">
                    {index > 0 && page - pages[index - 1] > 1 && (
                        <span className="text-sm text-[#2f3d37] sm:text-base">...</span>
                    )}
                    <button
                        onClick={() => onPageChange(page)}
                        aria-label={`Halaman ${page}`}
                        aria-current={currentPage === page ? "page" : undefined}
                        className={`flex h-8 w-8 items-center justify-center rounded-lg text-sm font-medium sm:h-10 sm:w-10 sm:rounded-xl sm:text-lg ${
                            currentPage === page
                                ? "bg-[#34443d] text-white"
                                : "text-[#2f3d37] hover:bg-gray-100"
                        }`}
                    >
                        {page}
                    </button>
                </div>
            ))}

            <button
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                aria-label="Halaman berikutnya"
                className="flex h-9 w-9 items-center justify-center text-[#2f3d37] disabled:text-gray-300 sm:h-12 sm:w-12"
            >
                <ChevronRight size={20} />
            </button>
        </div>
    );
}