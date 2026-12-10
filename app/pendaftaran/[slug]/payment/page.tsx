"use client";

import { useRouter } from "next/navigation";
import PaymentForm from "@/components/PaymentForm";
import TournamentHero from "@/components/TournamentHero";
import Navbar from "@/components/navbar";
import Footer from "@/components/Footer";

export default function PaymentPage() {
    const router = useRouter();

    return (
        <div>
            <Navbar />
            <TournamentHero />
            <PaymentForm />
            <Footer />
        </div>
    );
}