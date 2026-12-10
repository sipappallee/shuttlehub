"use client";

import { Search } from "lucide-react";

interface SearchBarProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
}

export default function SearchBar({
    value,
    onChange,
    placeholder = "Search...",
    className = "",
}: SearchBarProps) {
    return (
        <div className={`relative w-full min-w-0 ${className}`}>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full rounded-full border border-[#d7e0d9] bg-white py-2 pl-9 pr-3 text-sm outline-none transition focus:border-[#8eaa94] focus:ring-2 focus:ring-[#dcebdd]"
            />
        </div>
    );
}