import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function Hero() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="ml-15 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <h1 className="max-w-2xl text-4xl font-bold leading-tight md:text-5xl">
              The Evolution of the
              <br />
              Jump Smash
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-6 text-[#6c756f]">
              Analyzing the biomechanics and historical progression of
              badminton's most spectacular and dominating offensive weapon,
              from early pioneers to today's overwhelmingly powerful smashes.
            </p>

            <div className="mt-5 flex items-center gap-3 text-[11px] text-[#879089]">
              <span>Oct 20, 2026</span>
              <span>•</span>
              <Link href="/detailartikel" className="flex items-center gap-1 text-[#427934]">Read article <ArrowRight size={14} /></Link>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md overflow-hidden rounded-xl">
            <Image
              src="/foto/jump-smash.png"
              alt="Jump Smash"
              width={700}
              height={700}
              className="h-[550px] w-full object-cover"
            />
          </div>
        </div>
      </section>
  );
}