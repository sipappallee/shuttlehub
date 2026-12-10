"use client";

import SearchBar from "./SearchBar";

type Props = {
    search: string;
    startDate: string;
    endDate: string;
    status: string;
    ageCategory: string;
    onSearchChange: (value: string) => void;
    onStartDateChange: (value: string) => void;
    onEndDateChange: (value: string) => void;
    onStatusChange: (value: string) => void;
    onAgeCategoryChange: (value: string) => void;
};

const inputStyle =
    "h-10 w-full min-w-0 rounded-lg border border-[#d7e0d9] bg-white px-3 text-sm font-medium text-[#344035] outline-none transition placeholder:text-[#9aa39d] focus:border-[#8eaa94] focus:ring-2 focus:ring-[#dcebdd]";

const labelStyle =
    "mb-2 block text-xs font-bold text-[#344035] sm:text-sm";

export default function TournamentFilters({
    search,
    startDate,
    endDate,
    status,
    ageCategory,
    onSearchChange,
    onStartDateChange,
    onEndDateChange,
    onStatusChange,
    onAgeCategoryChange,
}: Props) {
    return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-5">
            <div className="min-w-0">
                <label className={labelStyle}>
                    Cari Turnamen
                </label>

                <SearchBar
                    value={search}
                    onChange={onSearchChange}
                    placeholder="Telusuri Turnamen ...."
                    className="w-full"
                />
            </div>

            <div className="min-w-0">
                <label className={labelStyle}>
                    Tanggal Mulai
                </label>

                <input
                    type="date"
                    value={startDate}
                    onChange={(e) => onStartDateChange(e.target.value)}
                    className={inputStyle}
                />
            </div>

            <div className="min-w-0">
                <label className={labelStyle}>
                    Tanggal Berakhir
                </label>

                <input
                    type="date"
                    value={endDate}
                    onChange={(e) => onEndDateChange(e.target.value)}
                    className={inputStyle}
                />
            </div>

            <div className="min-w-0">
                <label className={labelStyle}>
                    Status
                </label>

                <select
                    value={status}
                    onChange={(e) => onStatusChange(e.target.value)}
                    className={inputStyle}
                >
                    <option value="All">Semua Status</option>
                    <option value="akan_datang">Akan Datang</option>
                    <option value="berlangsung">Berlangsung</option>
                    <option value="selesai">Selesai</option>
                </select>
            </div>

            <div className="min-w-0">
                <label className={labelStyle}>
                    Kategori Usia
                </label>

                <select
                    value={ageCategory}
                    onChange={(e) => onAgeCategoryChange(e.target.value)}
                    className={inputStyle}
                >
                    <option value="All">Semua Kategori Usia</option>
                    <option value="U9">U9</option>
                    <option value="U11">U11</option>
                    <option value="U13">U13</option>
                    <option value="U15">U15</option>
                    <option value="U17">U17</option>
                    <option value="U19">U19</option>
                    <option value="U21">U21</option>
                </select>
            </div>
        </div>
    );
}