import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function Hero() {
    return (
        <section className="relative w-full overflow-hidden">
            <div className="absolute inset-0">
                <Image
                    src="/foto/beranda.jpg"
                    alt="Lapangan bulu tangkis"
                    fill
                    priority
                    sizes="100vw"
                    className="object-cover object-center"
                />
            </div>

            <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/55 to-black/10" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/10" />

            <div className="relative z-10 mx-auto flex min-h-[480px] max-w-7xl items-center px-5 py-28 sm:min-h-[560px] sm:px-8 lg:min-h-[650px] lg:px-12">
                <div className="max-w-2xl translate-y-10">
                    <h1 className="text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl">
                        Ikuti Permainan,
                        <span className="block text-[#ABE0AF]">
                            Rasakan Semangatnya
                        </span>
                    </h1>

                    <p className="mt-5 max-w-lg text-sm leading-6 text-white/75 sm:text-base sm:leading-7">
                        Temukan atlet, jelajahi turnamen, pantau
                        peringkat, dan ikuti informasi terbaru
                        seputar dunia bulu tangkis.
                    </p>

                    <div className="mt-8 flex flex-wrap items-center gap-5">
                        <Link
                            href="/tournament"
                            className="inline-flex items-center gap-3 rounded-full bg-[#ABE0AF] px-6 py-3.5 text-sm font-semibold text-[#243b2a] transition-all duration-300 hover:bg-white"
                        >
                            Jelajahi Turnamen
                            <ArrowRight size={17} />
                        </Link>

                        <Link
                            href="/rankings"
                            className="group inline-flex items-center gap-2 border-b border-[#ABE0AF] py-2 text-sm font-medium text-white transition-colors hover:text-[#ABE0AF]"
                        >
                            Lihat Peringkat
                            <ArrowRight size={17} />
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}