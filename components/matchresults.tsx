"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

const matchResults = [
    {
        tournament: "Indonesia Open 2026",
        category: "Men's Singles Final",
        date: "June 7, 2026",
        players: [
            {
                name: "Victor Lie",
                country: "CAN",
                score: "21",
                score2: "21",
            },
            {
                name: "Jonathan Christie",
                country: "INA",
                score: "19",
                score2: "8",
            },
        ],
    },
    {
        tournament: "Indonesia Masters 2024",
        category: "Men's Singles Final",
        date: "Jan 7, 2024",
        players: [
            {
                name: "Anders Antonsen",
                country: "DEN",
                score: "18",
                score2: "13",
            },
            {
                name: "Brian Yang",
                country: "CAN",
                score: "21",
                score2: "21",
            },
        ],
    },
];

const tournaments = [
    {
        dateMonth: "Aug",
        dateDay: "17",
        name: "Hydroplus Sirkuit Nasional B Bengkulu",
        status: "Live",
        location: "Bengkulu",
        description: "live now",
        image: "/foto/image.png",
    },
    {
        dateMonth: "Aug",
        dateDay: "24",
        name: "Acibara Champion Cup",
        status: "Registration open",
        location: "Nusa Tenggara Barat",
        description: "open until Aug 29",
        image: "/foto/image.png",
    },
    {
        dateMonth: "Aug",
        dateDay: "26",
        name: "Kejurda PBSI DIY 2026",
        status: "Upcoming",
        location: "Daerah Istimewa Yogyakarta",
        description: "runs through Aug 30",
        image: "/foto/image.png",
    },
];

export default function MatchResults() {
    return (
        <section className="bg-[#f5f6f4] py-14">
            <div className="mx-auto max-w-6xl px-6">
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.7fr_1fr]">
                    <div>
                        <div className="mb-6 border-b border-[#cfd5d0] pb-2">
                            <h2 className="text-2xl font-semibold tracking-[-0.4px] text-[#2f3935]">
                                Match Results
                            </h2>
                        </div>
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            {matchResults.map((match, index) => (
                                <div key={index} className="overflow-hidden rounded-lg bg-[#e8efea]">
                                    <div className="border-b border-[#d8dfda] px-4 py-3">
                                        <div className="flex items-center justify-between gap-2">
                                            <h3 className="truncate text-xs font-medium text-[#34403a]">
                                                {match.tournament}
                                            </h3>
                                            <span className="shrink-0 text-[10px] text-[#8a938d]">
                                                {match.date}
                                            </span>
                                        </div>
                                        <span className="mt-0.5 block text-[10px] text-[#8a938d]">
                                            {match.category}
                                        </span>
                                    </div>
                                    <div className="space-y-2 px-3 py-3">
                                        {match.players.map((player, playerIndex) => (
                                            <div
                                                key={playerIndex}
                                                className="flex items-center justify-between gap-3 rounded bg-[#dce8df] px-4 py-3"
                                            >
                                                <div className="flex min-w-0 flex-1 items-center gap-3">
                                                    <span className="truncate text-sm font-medium text-[#303a35]">
                                                        {player.name}
                                                    </span>

                                                    <span className="shrink-0 text-[10px] text-[#8b958f]">
                                                        {player.country}
                                                    </span>
                                                </div>

                                                <div className="flex shrink-0 items-center gap-3 text-sm font-medium text-[#37423c]">
                                                    <span>{player.score}</span>
                                                    <span>{player.score2}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div>
                        <div className="mb-5 flex items-center justify-between border-b border-[#cfd5d0] pb-2">
                            <h2 className="text-2xl font-semibold tracking-[-0.4px] text-[#2f3935]">
                                Tournament
                            </h2>
                            <Link href="/event" className="flex items-center gap-1 text-[#427934]">
                                View All <ArrowRight size={14} />
                            </Link>
                        </div>

                        <div className="space-y-2">
                            {tournaments.map((tournament, index) => (
                                <Link
                                    key={index}
                                    href="/tournaments"
                                    className="block overflow-hidden rounded-lg border border-[#d9dedb] bg-[#f8f9f8] transition-shadow hover:shadow-md"
                                >
                                    <div className="flex items-center gap-4 px-4 py-3">
                                        <div className="flex w-10 flex-col items-center border-r border-[#e1e5e2] pr-3">
                                            <span className="text-[10px] font-medium uppercase text-[#7d8781]">
                                                {tournament.dateMonth}
                                            </span>

                                            <span className="text-lg font-bold leading-none text-[#37413c]">
                                                {tournament.dateDay}
                                            </span>
                                        </div>
                                        <div className="relative h-10 w-12 shrink-0 overflow-hidden rounded">
                                            <Image
                                                src={tournament.image}
                                                alt={tournament.name}
                                                fill
                                                className="object-cover"
                                            />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-2">
                                                <h3 className="truncate text-sm font-semibold text-[#303a35]">
                                                    {tournament.name}
                                                </h3>

                                                <span
                                                    className={`text-[10px] font-medium ${
                                                        tournament.status === "Live"
                                                            ? "text-red-500"
                                                            : tournament.status === "Registration open"
                                                                ? "text-[#778a6d]"
                                                                : "text-[#7c8580]"
                                                    }`}
                                                >
                                                    {tournament.status}
                                                </span>
                                            </div>

                                            <p className="mt-0.5 truncate text-xs text-[#7d8781]">
                                                {tournament.location} • {tournament.description}
                                            </p>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}