import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

export default function Footer() {
  const quickLinks = [
    { name: "Beranda", href: "/" },
    { name: "Pemain", href: "/players" },
    { name: "Peringkat", href: "/rankings" },
    { name: "Turnamen", href: "/tournament" },
    { name: "Berita", href: "/news" },
  ];

  return (
    <footer className="border-t border-white/[0.08] bg-[#0D211B] text-white">
      <div className="mx-auto max-w-[1800px] px-6 py-10 sm:px-10 sm:py-12 xl:px-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[1.2fr_1fr_auto] md:gap-12 lg:gap-20">
          <div className="max-w-md">
            <Link href="/" className="inline-flex items-center gap-3">
              <Image
                src="/foto/logo.png"
                alt="Logo ShuttleHub"
                width={150}
                height={60}
                priority
                className="h-auto w-12 sm:w-[100px]"
              />

              <span className="border-l border-white/20 pl-3 text-sm font-semibold tracking-[0.16em] text-white sm:text-base">
                SHUTTLEHUB
              </span>
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-7 text-white/55">
              Pusat informasi bulu tangkis. Temukan atlet, jelajahi
              turnamen, pantau peringkat, dan ikuti perkembangan
              dunia bulu tangkis.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/login"
                className="group inline-flex min-h-10 items-center gap-2 rounded-full bg-[#ABE0AF] px-5 text-sm font-semibold text-[#14251D] hover:bg-[#C3EBC6]"
              >
                Masuk
              </Link>
            </div>
          </div>

          <div className="md:justify-self-end md:text-right">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-white/40">
              TAUTAN CEPAT
            </h3>

            <div className="mt-5 grid grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-3 md:grid-cols-1 md:justify-items-end">
              {quickLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  className="w-fit text-sm text-white/65 transition-colors duration-200 hover:text-[#ABE0AF]"
                >
                  {link.name}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/[0.08] pt-5 sm:mt-12 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-white/40">
            © 2026 ShuttleHub. Hak cipta dilindungi.
          </p>
        </div>
      </div>
    </footer>
  );
}