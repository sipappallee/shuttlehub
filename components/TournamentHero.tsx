import Image from "next/image";

export default function TournamentHero() {
    return (
        <section className="relative h-[400px] w-full overflow-hidden sm:h-[400px] lg:h-[500px]">
            <div className="absolute inset-0">
                <Image
                    src="/foto/turnamen.jpg"
                    alt="Pemain bulu tangkis"
                    fill
                    priority
                    sizes="100vw"
                    className="object-cover object-center"
                />
            </div>

            <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/55 to-black/10" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/10" />

            <div className="relative z-10 mx-auto flex h-[400px] max-w-7xl items-center px-5 sm:h-[400px] sm:px-8 lg:h-[500px] lg:px-12">
                <div className="max-w-2xl text-white">
                    <h1 className="text-2xl font-bold leading-[1.1] tracking-tight text-white sm:text-3xl md:text-5xl lg:text-5xl">
                        Turnamen
                        <br />
                        Badminton
                    </h1>

                    <p className="mt-5 max-w-lg text-sm leading-6 text-white/75 sm:text-base sm:leading-7">
                        Jelajahi berbagai turnamen Badminton yang akan datang maupun yang sedang berlangsung.
                    </p>
                </div>
            </div>
        </section>
    );
}