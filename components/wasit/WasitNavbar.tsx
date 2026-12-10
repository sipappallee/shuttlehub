"use client";

import Image from "next/image";
import Link from "next/link";
import { LogOut } from "lucide-react";
import { useEffect, useState } from "react";

export default function WasitNavbar() {
    const [nama, setNama] = useState("wasit");

    useEffect(() => {
        const namaUser = localStorage.getItem("nama_wasit");

        if (namaUser) {
            setNama(namaUser);
        }
    }, []);

    function handleLogout() {
        localStorage.removeItem("token_wasit");
        localStorage.removeItem("nama_wasit");

        document.cookie = "token_wasit=; path=/; max-age=0; samesite=lax";
        document.cookie = "role_wasit=; path=/; max-age=0; samesite=lax";

        window.location.href = "/login";
    }

    return (
        <nav className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#0D211B]/90 shadow-sm backdrop-blur-xl">
            <div className="mx-auto flex h-[64px] w-full max-w-[1800px] items-center justify-between gap-3 px-4 sm:h-[76px] sm:px-8 xl:px-16">
                <Link
                    href="/wasit"
                    className="flex min-w-0 shrink-0 items-center gap-2 sm:gap-3"
                >
                    <Image
                        src="/foto/logo.png"
                        alt="ShuttleHub logo"
                        width={150}
                        height={60}
                        priority
                        className="h-auto w-9 sm:w-[90px]"
                    />

                    <span className="border-l border-white/20 pl-2 text-xs font-bold tracking-[0.12em] text-white sm:pl-3 sm:text-base sm:tracking-[0.14em]">
                        SHUTTLEHUB
                    </span>
                </Link>

                <div className="flex min-w-0 items-center gap-2 sm:gap-5">
                    <div className="flex min-w-0 items-center gap-2 border-r border-white/15 pr-2 sm:gap-3 sm:pr-5">
                        <div className="min-w-0 text-right sm:text-left">
                            <p className="max-w-[110px] truncate text-xs font-semibold text-white sm:max-w-none sm:text-sm">
                                {nama}
                            </p>

                            <p className="mt-0.5 text-[10px] text-white/55 sm:text-xs">
                                Panel Wasit
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleLogout}
                        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.07] px-2.5 py-2 text-xs font-medium text-white transition hover:border-red-400/40 hover:bg-red-500/10 hover:text-red-300 sm:gap-2 sm:rounded-xl sm:px-4 sm:py-2.5 sm:text-sm"
                    >
                        <LogOut size={15} className="sm:size-4" />
                        <span>Keluar</span>
                    </button>
                </div>
            </div>
        </nav>
    );
}