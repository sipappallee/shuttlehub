import type { Metadata } from "next";
import "./globals.css";
import Providers from "@/components/Providers";

export const metadata: Metadata = {
    title: "ShuttleHub",
    description: "Badminton information platform",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    return (
        <html lang="id">
            <body>
                <Providers>{children}</Providers>
            </body>
        </html>
    );
}