import Link from "next/link";
import Image from "next/image";

export default function Footer() {
  return (
    <footer className="bg-[#314238] text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 md:grid-cols-[auto_1fr_auto] md:items-start">        
        <div>
          <Image
            src="/foto/logo.png"
            alt="ShuttleHub Logo"
            width={120}
            height={50}
            className="h-auto w-[120px]"
          />
        </div>

        <div>
          <h3 className="text-lg font-semibold">
            ShuttleHub
          </h3>

          <p className="mt-3 max-w-md text-xs leading-5 text-[#c4cdc5]">
            A modern badminton information platform covering players,
            tournaments, rankings, match results, and the latest badminton
            stories.
          </p>
        </div>
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider">
            Quick Links
          </h4>
          <div className="mt-4 flex flex-col gap-2 text-xs text-[#c4cdc5]">
            <Link href="/players" className="transition hover:text-white">
              Players
            </Link>
            <Link href="/news" className="transition hover:text-white">
              News
            </Link>
            <Link href="/calendar" className="transition hover:text-white">
                Calendar
            </Link>
            <Link href="/rankings" className="transition hover:text-white">
              Rankings
            </Link>
          </div>
        </div>
      </div>
      <div className="border-t border-[#526157]">
        <div className="mx-auto max-w-7xl px-6 py-4 text-[10px] text-[#aeb9b1]">
          © 2026 ShuttleHub. All rights reserved.
        </div>
      </div>
    </footer>
  );
}