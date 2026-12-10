import Image from "next/image";

export default function WasitHero() {
    return (
        <section className="relative w-full overflow-hidden bg-[#17251B]">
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

            <div className="absolute inset-0 bg-gradient-to-r from-[#102017]/90 via-[#102017]/65 to-[#102017]/20" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#102017]/35 to-transparent" />

            <div className="relative z-10 mx-auto flex min-h-[280px] max-w-7xl items-center px-5 py-12 sm:min-h-[350px] sm:px-8 sm:py-16 md:min-h-[390px] lg:min-h-[430px] lg:px-12">
                <div className="max-w-2xl">
                    <h1 className="text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl md:text-5xl lg:text-6xl">
                        Selamat Datang,
                        <span className="mt-1 block text-[#ABE0AF]">
                            Wasit ShuttleHub!
                        </span>
                    </h1>

                    <p className="mt-3 max-w-lg text-xs leading-6 text-white/75 sm:mt-5 sm:text-sm sm:leading-7 md:text-base">
                        Kelola pertandingan, pantau jadwal, dan pastikan
                        setiap pertandingan berjalan dengan baik.
                    </p>
                </div>
            </div>
        </section>
    );
}