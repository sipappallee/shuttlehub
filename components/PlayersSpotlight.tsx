"use client";

import { ArrowRight, ChevronDown } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";

const categories = [
  "Men's singles",
  "Women's singles",
  "Men's doubles",
  "Women's doubles",
  "Mixed doubles",
];

const rankings = [
  {
    rank: 1,
    name: "Shi Yuqi",
    country: "China",
    points: "94,255",
    image: "/foto/shi yuqi.jpg",
  },
  {
    rank: 2,
    name: "Kunlavut Vitidsarn",
    country: "Thailand",
    points: "91,215",
    image: "/foto/kunlavut.jpg",
  },
  {
    rank: 3,
    name: "Jonatan Christie",
    country: "Indonesia",
    points: "89,231",
    image: "/foto/jonathan2.jpg",
  },
  {
    rank: 4,
    name: "Anders Antonsen",
    country: "Denmark",
    points: "87,705",
    image: "/foto/Anders Antonsen.jpg",
  },
  {
    rank: 5,
    name: "Christo Popov",
    country: "France",
    points: "87,002",
    image: "/foto/Christo Popov.jpg",
  },
];

export default function PlayerSection() {
  const [selectedCategory, setSelectedCategory] = useState(categories[0]);
  const [isOpen, setIsOpen] = useState(false);
  const wrappperRef = useRef<HTMLDivElement>(null);

  return (
    <section className="mx-auto max-w-7xl px-8 py-10 sm:px-12 lg:px-16">
      <div className="grid gap-8 lg:grid-cols-[340px_1fr]">
        <div>
          <div className="mb-4 border-b border-[#cfd7d0] pb-2">
            <h2 className="text-xl font-semibold text-[#28332d]">
              Player Spotlight
            </h2>
          </div>

          <Link
            href="/players/shi-yuqi"
            className="group relative block h-[440px] overflow-hidden rounded-xl shadow-md transition-shadow hover:shadow-xl"
          >
            <Image
              src="/foto/shi yuqi.jpg"
              alt="Shi Yuqi"
              fill
              sizes="340px"
              className="object-cover transition-transform duration-500 group-hover:scale-110"
              priority
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

            <div className="absolute bottom-0 w-full p-6 text-white">
              <h3 className="text-2xl font-bold">Shi Yuqi</h3>

              <p className="text-sm text-white/70">
                China • Men's Singles
              </p>

              <div className="mt-4 grid grid-cols-2 border-t border-white/20 pt-3">
                <div>
                  <p className="text-[10px] text-white/60">RANK</p>
                  <p className="text-lg font-bold">#1</p>
                </div>

                <div className="text-right">
                  <p className="text-[10px] text-white/60">POINTS</p>
                  <p className="text-lg font-bold">94,255</p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-center gap-2 rounded bg-white/20 py-3 text-center text-sm font-medium backdrop-blur-sm transition-colors hover:bg-white/30">
                <span>View profile</span>
                <ArrowRight size={14} />
              </div>
            </div>
          </Link>
        </div>
        <div>
          <div className="mb-4 flex items-center justify-between border-b border-[#cfd7d0] pb-2">
            <h2 className="text-xl font-semibold text-[#28332d]">
              ShuttleHub Rankings
            </h2>

            <div className="flex items-center gap-4 text-[9px] text-[#77817b]">
              <div className="relative" ref={wrappperRef}>
                <button type="button" onClick={() => setIsOpen((prev) => !prev)} className="flex items-center gap-2 rounded px-1.5 py-1 transition-colors hover:bg-[#eaf0ea] hover:text-[#3f4943]">
                  {selectedCategory}
                  <ChevronDown size={12} className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
                </button>
                {isOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
                    <div className="absolute right-0 top-full z-20 mt-1.5 w-40 overflow-hidden rounded-lg border border-[#d8dfd9] bg-white py-1 shadow-lg">
                      {categories.map((category) => (
                        <button key={category} type="button" onClick={() => {
                          setSelectedCategory(category);
                          setIsOpen(false);
                        }} className={`block w-full px-3 py-2 text-left text-[11px] transition-colors hover:bg-[#eaf0ea] ${category === selectedCategory
                            ? "bg-[#dfe9df] font-medium text-[#3c6e48]"
                            : "text-[#59645d]"
                          }`}
                        >{category}</button>
                      ))}
                    </div>
                  </>
                )}
              </div>

              <span>•</span>

              <span>Aug 2026</span>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-[#d8dfd9] bg-white shadow-sm">
            {rankings.map((player, index) => (
              <Link
                key={player.rank}
                href={`/players/${player.name
                  .toLowerCase()
                  .replaceAll(" ", "-")}`}
                className={`grid grid-cols-[45px_50px_1fr_70px] items-center gap-3 border-b border-[#d8dfd9] px-5 py-2.5 transition-all duration-200 last:border-b-0 hover:bg-[#dfe9df] ${index === 0 ? "bg-[#dfe9df]" : ""
                  }`}
              >
                <span className="text-center text-sm font-medium text-[#3f4943]">
                  {player.rank}
                </span>

                <Image
                  src={player.image}
                  alt={player.name}
                  width={42}
                  height={42}
                  className="h-[42px] w-[42px] rounded-full object-cover"
                />

                <div>
                  <p className="text-sm font-medium text-[#303a34]">
                    {player.name}
                  </p>

                  <p className="mt-0.5 text-[9px] text-[#8a938d]">
                    {player.country}
                  </p>
                </div>

                <span className="text-right text-[9px] font-medium text-[#59645d]">
                  {player.points}
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-4 flex justify-center">
            <Link href="/event" className="flex items-center gap-1 text-[#427934]">View full rangkings <ArrowRight size={14} /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}