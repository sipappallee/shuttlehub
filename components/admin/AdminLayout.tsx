"use client";

import { ReactNode } from "react";
import AdminSidebar from "./AdminSidebar";

type Props = {
    title: string;
    children: ReactNode;
};

export default function AdminLayout({ title, children }: Props) {
    return (
        <div className="flex min-h-screen bg-[#FAFFFA]">
            <AdminSidebar />

            <div className="min-w-0 flex-1 md:ml-64">
                <main className="mx-auto w-full max-w-7xl px-4 pb-5 pt-20 sm:px-8 sm:pb-8 sm:pt-20 md:pt-8">
                    {children}
                </main>
            </div>
        </div>
    );
}
