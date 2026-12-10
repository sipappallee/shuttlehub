"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Menu, X } from "lucide-react";

export default function Navbar() {
    const [isOpen, setIsOpen] = useState(false);
    const pathname = usePathname();

    useEffect(() => {
        setIsOpen(false);
    }, [pathname]);

    useEffect(() => {
        const closeMenu = () => setIsOpen(false);

        window.addEventListener("scroll", closeMenu);
        return () => window.removeEventListener("scroll", closeMenu);
    }, []);

    const navLinks = [
        { name: "Beranda", href: "/" },
        { name: "Pemain", href: "/players" },
        { name: "Peringkat", href: "/rankings" },
        { name: "Turnamen", href: "/tournament" },
        { name: "Berita", href: "/news" },
    ];

    const isActive = (href: string) => {
        if (href === "/") return pathname === "/";
        return pathname === href || pathname.startsWith(`${href}/`);
    };

    return (
        <nav className="fixed inset-x-0 top-0 z-50 border-b border-white/[0.08] bg-[#0D211B]/50 backdrop-blur-md">
            <div className="mx-auto flex h-[88px] max-w-[1800px] items-center justify-between px-6 sm:px-10 xl:px-16">
                <Link href="/" className="flex shrink-0 items-center gap-3">
                    <Image
                        src="/foto/logo.png"
                        alt="ShuttleHub logo"
                        width={150}
                        height={60}
                        priority
                        className="h-auto w-12 sm:w-[100px]"
                    />

                    <span className="border-l border-white/30 pl-3 text-sm font-semibold tracking-[0.16em] text-white sm:text-base">
                        SHUTTLEHUB
                    </span>
                </Link>

                <div className="ml-auto hidden items-center gap-1 rounded-full border border-white/[0.12] bg-white/[0.06] p-1.5 backdrop-blur-xl lg:flex">
                    {navLinks.map((link) => {
                        const active = isActive(link.href);

                        return (
                            <Link
                                key={link.name}
                                href={link.href}
                                aria-current={active ? "page" : undefined}
                                className={`rounded-full px-5 py-2.5 text-sm font-medium transition-all duration-300 ${
                                    active
                                        ? "bg-[#ABE0AF] text-[#14251D] shadow-[0_0_16px_rgba(171,224,175,0.15)]"
                                        : "text-white/80 hover:bg-white/10 hover:text-white"
                                }`}
                            >
                                {link.name}
                            </Link>
                        );
                    })}
                </div>

                <button
                    type="button"
                    onClick={() => setIsOpen(!isOpen)}
                    className="ml-auto rounded-full border border-white/15 p-2.5 text-white transition hover:border-[#ABE0AF]/50 hover:text-[#ABE0AF] lg:hidden"
                    aria-label={isOpen ? "Tutup menu" : "Buka menu"}
                    aria-expanded={isOpen}
                    aria-controls="mobile-menu"
                >
                    {isOpen ? <X size={22} /> : <Menu size={22} />}
                </button>
            </div>

            {isOpen && (
                <>
                    <button
                        type="button"
                        aria-label="Tutup menu"
                        onClick={() => setIsOpen(false)}
                        className="fixed inset-0 top-[88px] z-40 bg-black/50 lg:hidden"
                    />

                    <div
                        id="mobile-menu"
                        className="absolute left-0 top-full z-50 w-full border-t border-white/10 bg-[#0D211B]/95 px-5 py-5 shadow-xl backdrop-blur-xl lg:hidden"
                    >
                        <div className="mx-auto flex max-w-7xl flex-col gap-2">
                            {navLinks.map((link) => {
                                const active = isActive(link.href);

                                return (
                                    <Link
                                        key={link.name}
                                        href={link.href}
                                        onClick={() => setIsOpen(false)}
                                        className={`flex items-center justify-between rounded-full px-5 py-3.5 text-sm font-medium transition-all duration-300 ${
                                            active
                                                ? "bg-[#ABE0AF] text-[#14251D]"
                                                : "text-white/80 hover:bg-white/10 hover:text-white"
                                        }`}
                                    >
                                        {link.name}

                                        {active && (
                                            <span className="h-2 w-2 rounded-full bg-[#14251D]" />
                                        )}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                </>
            )}
        </nav>
    );
}