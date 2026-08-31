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
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="flex items-center justify-center gap-5">
      <button onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1} className="flex h-12 w-12 items-center justify-center text-[#2f3d37] disabled:text-gray-300">
        <ChevronLeft size={20} />
      </button>

      {pages.map((page) => (
        <button
          key={page}
          onClick={() => onPageChange(page)}
          className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg font-medium ${
            page === currentPage
              ? "bg-[#34443d] text-white"
              : "text-[#2f3d37] hover:bg-gray-100"
          }`}
        >
          {page}
        </button>
      ))}

      <button onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages} className="flex h-12 w-12 items-center justify-center text-[#2f3d37] disabled:text-gray-300">
        <ChevronRight size={20} />
      </button>
    </div>
  );
}