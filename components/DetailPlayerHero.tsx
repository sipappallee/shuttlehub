
import Image from "next/image";
import type { Player } from "@/lib/player-api";
import Breadcrumb from "./Breadcrumb";

type Props = {
    player: Player;
};

export default function DetailPlayerHero({ player }: Props) {
    const isDoubles = Boolean(player.image2);

    return (
        <section className="relative h-[400px] w-full overflow-hidden sm:h-[400px] lg:h-[500px]">
            <div
                className="absolute inset-0 bg-cover bg-center"
                style={{
                    backgroundImage: "url('/foto/playerdetail.jpg')",
                    backgroundPosition: "center 30%",
                }}
                aria-hidden="true"
            />

            <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/55 to-black/10" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/10" />

            <div className="relative z-10 mx-auto max-w-7xl px-5 pt-24 sm:px-8 sm:pt-28 lg:px-12 lg:pt-28">
                <Breadcrumb
                    label="Players"
                    href="/players"
                    current={player.name}
                />
            </div>

            <div className="relative z-10 mx-auto flex h-[260px] max-w-7xl items-center gap-3 px-5 sm:h-[280px] sm:gap-6 sm:px-8 lg:h-[340px] lg:gap-8 lg:px-12">                
                <div
                    className={`relative flex h-36 shrink-0 overflow-hidden rounded-2xl border-2 border-white/80 bg-black/20 shadow-xl sm:h-44 lg:h-64 ${isDoubles
                            ? "w-52 sm:w-64 lg:w-80"
                            : "w-36 sm:w-44 lg:w-64"
                        }`}
                >
                    <div className="relative h-full min-w-0 flex-1">
                        <Image
                            src={player.image}
                            alt={player.name.split(" & ")[0]}
                            fill
                            sizes="320px"
                            className="object-cover object-top"
                            priority
                            unoptimized
                        />
                    </div>

                    {isDoubles && player.image2 && (
                        <>
                            <div className="w-px shrink-0 bg-white/50" />

                            <div className="relative h-full min-w-0 flex-1">
                                <Image
                                    src={player.image2}
                                    alt={player.name.split(" & ")[1] ?? player.name}
                                    fill
                                    sizes="320px"
                                    className="object-cover object-top"
                                    priority
                                    unoptimized
                                />
                            </div>
                        </>
                    )}
                </div>

                <div className="min-w-0 flex-1 text-white">
                    <h1 className="break-words text-2xl font-bold leading-[1.1] tracking-tight sm:text-3xl md:text-5xl lg:text-5xl">
                        {player.name}
                    </h1>

                    <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-white/75 sm:text-sm md:text-base">
                        {player.eventCategory}
                    </p>

                    <div className="mt-3 flex min-w-0 items-center gap-2">
                        <div className="relative h-3.5 w-5 shrink-0 overflow-hidden rounded-sm sm:h-5 sm:w-7">
                            <Image
                                src={player.countryFlag}
                                alt={`Bendera ${player.country}`}
                                fill
                                sizes="50px"
                                className="object-cover"
                            />
                        </div>

                        <span className="truncate text-xs text-white/90 sm:text-sm md:text-base">
                            {player.country}
                        </span>
                    </div>
                </div>

                {player.rank != null && (
                    <div className="shrink-0 border-l border-white/30 pl-3 text-right text-white sm:pl-5 lg:pl-8">
                        <p className="text-[10px] text-white/75 sm:text-xs md:text-sm">
                            Peringkat
                        </p>

                        <p className="mt-1 text-lg font-bold sm:text-2xl md:text-3xl lg:text-4xl">
                            #{player.rank}
                        </p>
                    </div>
                )}
            </div>
        </section>
    );
}