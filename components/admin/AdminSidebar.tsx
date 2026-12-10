"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { LayoutDashboard, Trophy, Users, ClipboardList, GitFork, Newspaper, ShieldCheck, LogOut, Swords, Radio, Menu, X } from "lucide-react";

const menuGroups = [
    {
        title: "MENU UTAMA",
        items: [
            { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
            { label: "Turnamen", href: "/admin/turnamen", icon: Trophy },
            { label: "Pendaftaran", href: "/admin/pendaftaran", icon: ClipboardList },
            { label: "Pemain", href: "/admin/pemain", icon: Users },
            { label: "Pertandingan", href: "/admin/pertandingan", icon: Swords },
            { label: "Draw & Bracket", href: "/admin/drawbracket", icon: GitFork },
            { label: "Live Score", href: "/admin/live-score", icon: Radio },
        ],
    },
    {
        title: "KONTEN",
        items: [
            { label: "Berita", href: "/admin/artikel", icon: Newspaper },
        ],
    },
    {
        title: "PENGATURAN",
        items: [
            { label: "Kelola Akun", href: "/admin/pengguna", icon: ShieldCheck },
        ],
    },
];

export default function AdminSidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const [menuOpen, setMenuOpen] = useState(false);

    const handleLogout = () => {
        localStorage.removeItem("token_admin");
        localStorage.removeItem("nama_admin");

        document.cookie = "token_admin=; path=/; max-age=0; samesite=lax";
        document.cookie = "role_admin=; path=/; max-age=0; samesite=lax";

        router.replace("/");
        router.refresh();
    };

    const renderMenu = (mobile = false) => (
        <nav className="space-y-4 px-2 py-2">
            {menuGroups.map((group) => (
                <div key={group.title}>
                    <p className="mb-2 px-4 text-[10px] font-semibold tracking-wider text-[#B5C2B7]">
                        {group.title}
                    </p>

                    <div className="space-y-1">
                        {group.items.map((item) => {
                            const Icon = item.icon;

                            const active =
                                item.href === "/admin"
                                    ? pathname === "/admin"
                                    : pathname === item.href ||
                                    pathname.startsWith(`${item.href}/`);

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => mobile && setMenuOpen(false)}
                                    className={`flex items-center gap-3 rounded-md px-4 py-2.5 text-sm transition ${active
                                            ? "bg-[#ABE0AF] font-semibold text-[#263B2B]"
                                            : "font-medium text-white hover:bg-white/10"
                                        }`}
                                >
                                    <Icon size={17} />
                                    {item.label}
                                </Link>
                            );
                        })}
                    </div>
                </div>
            ))}
        </nav>
    );

    return (
        <>
            <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 shrink-0 flex-col overflow-y-auto bg-[#344035] text-white md:flex">
                <div className="mt-2 flex h-24 items-center justify-center">
                    <span className="text-xl font-bold italic">
                        ShuttleHub
                    </span>
                </div>

                <div className="flex-1">
                    {renderMenu()}
                </div>

                <div className="border-t border-white/20 px-3 py-4">
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-md px-4 py-3 text-sm font-semibold text-[#FF7777] transition hover:bg-white/10"
                    >
                        <LogOut size={17} />
                        Keluar
                    </button>
                </div>
            </aside>

            <div className="fixed left-0 top-0 z-50 w-full bg-[#344035] text-white md:hidden">
                <div className="flex h-16 items-center justify-between px-5">
                    <span className="text-xl font-bold italic">
                        ShuttleHub
                    </span>

                    <button
                        type="button"
                        onClick={() => setMenuOpen(!menuOpen)}
                        className="rounded-md p-2 transition hover:bg-white/10"
                        aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
                    >
                        {menuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>

                {menuOpen && (
                    <div className="max-h-[calc(100vh-64px)] overflow-y-auto border-t border-white/20 px-2 py-3">
                        {renderMenu(true)}

                        <div className="mt-3 border-t border-white/20 px-3 py-3">
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="flex w-full items-center gap-3 rounded-md px-4 py-3 text-sm font-semibold text-[#FF7777] transition hover:bg-white/10"
                            >
                                <LogOut size={17} />
                                Keluar
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}