import Link from "next/link";
import Image from "next/image";

export default function Navbar() {
    return (
        <nav className="border-b bg-[#344035]">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
                <Image src="/foto/logo.png" alt="logo" width={120} height={50} className="ml-6" />
                <div className="absolute left-1/2 flex -translate-x-1/2 items-center gap-6">
                    <Link href="/" className="font-bold border-b-2 border-transparent px-3 pb-1 text-[#ABE0AF] hover:border-[#ABE0AF]">Home</Link>
                    <Link href="/players" className="font-bold border-b-2 border-transparent px-3 pb-1 text-[#ABE0AF] hover:border-[#ABE0AF]">Players</Link>
                    <Link href="/event" className="font-bold border-b-2 border-transparent px-3 pb-1 text-[#ABE0AF] hover:border-[#ABE0AF]">Event</Link>
                    <Link href="/news" className="font-bold border-b-2 border-transparent px-3 pb-1 text-[#ABE0AF] hover:border-[#ABE0AF]">News</Link>
                </div>
                <Link href="/join-officer" className="rounded-full bg-[#a9d3af] mr-20 px-5 py-3 text-[#344035]">
                    Join the Officer
                </Link>
            </div>
        </nav>
    )
}