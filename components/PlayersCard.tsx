import Link from "next/link";
import Image from "next/image";
import type { Player } from "@/lib/player-api";

interface PlayerCardProps {
    player: Player;
}

export default function PlayerCard({ player }: PlayerCardProps) {
    return (
        <Link
            href={`/players/${player.id}`}
            className="group block overflow-hidden rounded-xl border border-[#E5EBE4] bg-white"
        >
            <article>
                <div className="relative flex h-[220px] w-full overflow-hidden bg-[#F1F4F0]">
                    <div className="relative h-full flex-1 overflow-hidden">
                        <Image
                            src={player.image}
                            alt={player.name.split(" & ")[0]}
                            fill
                            sizes="(min-width: 1024px) 12vw, 50vw"
                            className="object-cover object-top"
                            unoptimized
                        />
                    </div>

                    {player.image2 && (
                        <div className="relative h-full flex-1 overflow-hidden border-l border-white">
                            <Image
                                src={player.image2}
                                alt={player.name.split(" & ")[1] || player.name}
                                fill
                                sizes="(min-width: 1024px) 12vw, 50vw"
                                className="object-cover object-top"
                                unoptimized
                            />
                        </div>
                    )}
                </div>

                <div className="p-4 sm:p-5">
                    <div>
                        <h3 className="text-base font-semibold leading-relaxed text-[#344035] whitespace-normal break-words">
                            {player.name}
                        </h3>

                        <p className="mt-1 text-xs text-gray-500">
                            {player.eventCategory}
                        </p>
                    </div>

                    <div className="mt-4 flex items-center gap-2 border-t border-[#EEF1ED] pt-3">
                        <Image
                            src={player.countryFlag}
                            alt={`${player.country} flag`}
                            width={20}
                            height={14}
                            className="h-[14px] w-5 rounded-sm object-cover"
                            unoptimized
                        />

                        <span className="text-xs font-medium text-gray-600">
                            {player.country}
                        </span>
                    </div>
                </div>
            </article>
        </Link>
    );
}