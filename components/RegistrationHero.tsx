import Image from "next/image";

export default function TournamentHero() {
    return (
        <section className="relative h-[400px] w-full overflow-hidden sm:h-[400px] lg:h-[500px]">
            <div className="absolute inset-0">
                <Image
                    src="/foto/turnamen.jpg"
                    alt="Badminton tournaments"
                    fill
                    priority
                    sizes="100vw"
                    className="object-cover object-center"
                />
            </div>

            <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/55 to-black/10" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/10" />

            <div className="relative z-10 mx-auto flex h-[450px] max-w-7xl items-center px-5 sm:h-[450px] sm:px-8 lg:h-[550px] lg:px-12">
                <div className="max-w-2xl text-white">
                    <div className="space-y-1">
                        <h1 className="text-2xl font-bold italic leading-[1.1] tracking-tight text-[#c4f5d0] sm:text-3xl md:text-5xl lg:text-5xl">
                            Participant Registration
                        </h1>

                        <h2 className="text-2xl font-bold italic leading-[1.1] tracking-tight text-white sm:text-3xl md:text-5xl lg:text-5xl">
                            Badminton Tournaments
                        </h2>
                    </div>

                    <p className="mt-5 max-w-lg text-sm leading-6 text-white/75 sm:text-base sm:leading-7">
                        Explore upcoming and ongoing tournaments from around the world.
                    </p>
                </div>
            </div>
        </section>
    );
}