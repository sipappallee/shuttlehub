"use client";

import { CheckCircle2, X } from "lucide-react";

interface PaymentSuccessModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    participantName: string;
    tournamentName: string;
    categoryTitle: string;
    paymentMethodName: string;
    formattedPrice: string;
}

export default function PaymentSuccessModal({
    isOpen,
    onClose,
    onConfirm,
    participantName,
    tournamentName,
    categoryTitle,
    paymentMethodName,
    formattedPrice,
}: PaymentSuccessModalProps) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-3 sm:p-5">
            <div className="relative my-auto w-full max-w-md rounded-xl bg-white p-4 shadow-xl sm:rounded-2xl sm:p-6">
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close modal"
                    className="absolute right-3 top-3 rounded-full p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 sm:right-5 sm:top-5"
                >
                    <X size={20} />
                </button>

                <div className="px-5 pt-3 text-center sm:px-6 sm:pt-2">
                    <CheckCircle2
                        size={42}
                        className="mx-auto text-[#244a36] sm:h-12 sm:w-12"
                    />

                    <h2 className="mt-3 text-lg font-semibold text-[#244a36] sm:mt-4 sm:text-xl">
                        Pendaftaran Berhasil!
                    </h2>

                    <p className="mt-1 text-xs leading-relaxed text-gray-500 sm:text-sm">
                        Data pendaftaran kamu berhasil dikirim dan akan segera diproses.
                    </p>
                </div>

                <div className="mt-5 space-y-3 border-y border-gray-200 py-4 text-xs sm:mt-6 sm:text-sm">
                    <div className="flex items-start justify-between gap-4">
                        <span className="shrink-0 text-gray-500">Participant</span>
                        <span className="min-w-0 break-words text-right font-medium text-gray-800">
                            {participantName}
                        </span>
                    </div>

                    <div className="flex items-start justify-between gap-4">
                        <span className="shrink-0 text-gray-500">Tournament</span>
                        <span className="min-w-0 break-words text-right font-medium text-gray-800">
                            {tournamentName}
                        </span>
                    </div>

                    <div className="flex items-start justify-between gap-4">
                        <span className="shrink-0 text-gray-500">Category</span>
                        <span className="min-w-0 break-words text-right font-medium text-gray-800">
                            {categoryTitle}
                        </span>
                    </div>

                    <div className="flex items-start justify-between gap-4">
                        <span className="shrink-0 text-gray-500">Payment</span>
                        <span className="min-w-0 break-words text-right font-medium text-gray-800">
                            {paymentMethodName}
                        </span>
                    </div>

                    <div className="flex items-start justify-between gap-4 border-t border-gray-100 pt-3">
                        <span className="font-medium text-gray-800">Total</span>
                        <span className="break-words text-right font-semibold text-[#244a36]">
                            {formattedPrice}
                        </span>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={onConfirm}
                    className="mt-4 w-full rounded-lg bg-[#244a36] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#315c46] active:scale-[0.99] sm:mt-5"
                >
                    Back to Home
                </button>
            </div>
        </div>
    );
}
