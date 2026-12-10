export default function PlayersHero() {
    return (
        <section className="relative h-[450px] w-full overflow-hidden sm:h-[450px] lg:h-[550px]">
            <div
                className="absolute inset-0 bg-cover bg-center"
                style={{
                    backgroundImage: "url('/foto/players.jpg')",
                }}
                aria-hidden="true"
            />

            <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/40 to-black/10" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/10" />

            <div className="relative z-10 mx-auto flex h-[450px] max-w-7xl items-center px-5 sm:h-[450px] sm:px-8 lg:h-[550px] lg:px-12">
                <div className="max-w-2xl text-white">
                    <h1 className="text-2xl font-bold leading-[1.1] tracking-tight text-white sm:text-3xl md:text-5xl lg:text-5xl">
                        Jelajahi Atlet Bulu Tangkis
                        <br />
                        dan <span className="text-[#ABE0AF]">Perjalanan Mereka.</span>
                    </h1>

                    <p className="mt-5 max-w-lg text-sm leading-6 text-white/75 sm:text-base sm:leading-7">
                        Kenali para atlet di balik setiap pertandingan dan kompetisi.
                    </p>
                </div>
            </div>
        </section>
    );
}