"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState, type ElementType } from "react";
import { ArrowRight, CalendarDays, CreditCard, MapPin, Trophy, UserRound, Wallet } from "lucide-react";
import PaymentSuccessModal from "@/components/ModalSuccess";
import { getTournamentBySlug, type TurnamenApi } from "@/lib/turnamen-api";
import { createPayment, uploadPaymentProof } from "@/lib/registration-api";

const paymentMethods = [
  { id: "qris", name: "QRIS", description: "GoPay, OVO, DANA, ShopeePay", icon: Wallet },
  { id: "tf", name: "Transfer Bank", description: "BCA, BNI, BRI, Mandiri", icon: CreditCard },
];

const bankInfo = { bank: "BCA", accountNumber: "1234567890", accountName: "ShuttleHub" };

type Participant = {
  nama_lengkap?: string;
  nama_panggilan?: string;
  jenis_kelamin?: string;
  [key: string]: string | undefined;
};

type RegistrationData = Participant & {
  kelas_turnamen_id?: number;
  tournamentName?: string;
  eventCategory?: string;
  registrationType?: "tunggal" | "ganda";
  participants?: Participant[];
  pendaftaranId?: number;
  kodePendaftaran?: string;
};

function formatTanggal(tanggal?: string) {
  if (!tanggal) return "-";

  const date = new Date(`${tanggal.slice(0, 10)}T00:00:00`);

  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export default function PaymentPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const [currentTournament, setCurrentTournament] = useState<TurnamenApi | null>(null);
  const [selectedMethod, setSelectedMethod] = useState("");
  const [registration, setRegistration] = useState<RegistrationData | null>(null);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const savedData = sessionStorage.getItem("registrationData");

    if (savedData) {
      try {
        setRegistration(JSON.parse(savedData));
      } catch (error) {
        console.error("Gagal membaca data pendaftaran:", error);
        setMessage("Data pendaftaran tidak dapat dibaca.");
      }
    } else {
      setMessage("Data pendaftaran tidak ditemukan.");
    }
  }, []);

  useEffect(() => {
    if (!slug) return;

    getTournamentBySlug(slug)
      .then((data) => {
        console.log("DATA TURNAMEN LENGKAP:", data);
        setCurrentTournament(data);
      })
      .catch((error) => {
        console.error("Gagal mengambil data turnamen:", error);
        setMessage("Gagal mengambil data turnamen.");
      });
  }, [slug]);

  const categoryName = registration?.eventCategory || "-";
  const selectedCategory = currentTournament?.kelas_turnamen?.find(
    (item) => Number(item.id) === Number(registration?.kelas_turnamen_id)
  );

  const price = selectedCategory?.harga ?? 0;

  const priceText = price > 0
    ? `Rp ${price.toLocaleString("id-ID")}`
    : "";

  const hasPrice = price > 0;
  const method = paymentMethods.find((item) => item.id === selectedMethod);

  const participants = registration?.participants?.length ? registration.participants : registration ? [registration] : [];
  const participantName = participants[0]?.nama_lengkap || "-";
  const secondParticipantName = registration?.registrationType === "ganda"
    ? participants[1]?.nama_lengkap || "-"
    : ""; const tournamentName = currentTournament?.nama || registration?.tournamentName || "Tournament Name";

  async function handlePayment() {
    try {
      if (!registration) {
        setMessage("Data pendaftaran tidak ditemukan.");
        return;
      }

      if (!registration.eventCategory || !currentTournament) {
        setMessage("Data pendaftaran atau turnamen tidak ditemukan.");
        return;
      }

      if (!registration.pendaftaranId) {
        setMessage("ID pendaftaran tidak ditemukan.");
        return;
      }

      if (!selectedCategory || !hasPrice) {
        setMessage("Harga kategori tidak ditemukan.");
        return;
      }

      if (!selectedMethod) {
        setMessage("Pilih metode pembayaran terlebih dahulu.");
        return;
      }

      if (!proofFile) {
        setMessage("Upload bukti pembayaran terlebih dahulu.");
        return;
      }

      setMessage("Menyimpan pembayaran...");

      const metodePembayaran =
        selectedMethod === "tf" ? "transfer" : "qris";

      const pembayaranResult = await createPayment(
        currentTournament.id,
        registration.pendaftaranId,
        metodePembayaran,
      );

      const pembayaranId = pembayaranResult.data.id;

      await uploadPaymentProof(
        currentTournament.id,
        pembayaranId,
        proofFile,
      );

      setMessage("");
      setIsModalOpen(true);
    } catch (error) {
      console.error("Gagal menyimpan pembayaran:", error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Gagal menyimpan pembayaran.",
      );
    }
  }


  return (
    <main className="min-h-screen overflow-x-hidden bg-[#f8faf8] px-3 py-5 text-[#344035] sm:px-5 sm:py-7">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6">
          <h1 className="text-xl font-bold sm:text-2xl">Payment</h1>
          <p className="mt-1 text-sm text-gray-500">Complete your payment to confirm your registration.</p>
        </div>

        <div className="grid min-w-0 grid-cols-1 items-start gap-5 lg:grid-cols-[1.5fr_1fr]">
          <div className="min-w-0 space-y-5">
            <section className="rounded-lg border border-[#d5ded6] bg-white p-4 sm:p-5">
              <h2 className="mb-4 flex items-center gap-2 border-b border-[#e8eee9] pb-3 font-bold">
                <UserRound size={18} /> Payment Details
              </h2>

              <InfoRow icon={UserRound} label="Pemain 1" value={participantName} />
              <InfoRow label="Kode Pendaftaran" value={registration?.kodePendaftaran || "-"} />
              {registration?.registrationType === "ganda" && <InfoRow icon={UserRound} label="Pemain 2" value={secondParticipantName} />}
              <InfoRow icon={Trophy} label="Tournament" value={tournamentName} />
              <InfoRow icon={CalendarDays} label="Registration Date" value={formatTanggal(new Date().toISOString().slice(0, 10))} />
              <div className="mt-4 flex items-center justify-between border-t border-[#e8eee9] pt-4">
                <div>
                  <p className="text-sm text-gray-500">Total Payment</p>
                  <p className="mt-1 text-xl font-bold">{hasPrice ? priceText : "Harga belum tersedia"}</p>
                </div>
                <div className="rounded-md bg-[#e8f0e9] p-3">
                  <Wallet size={22} />
                </div>
              </div>
            </section>

            <section className="rounded-lg border border-[#d5ded6] bg-white p-4 sm:p-5">
              <h2 className="mb-4 flex items-center gap-2 border-b border-[#e8eee9] pb-3 font-bold">
                <CreditCard size={18} /> Choose Payment Method
              </h2>

              <div className="grid gap-3 sm:grid-cols-2">
                {paymentMethods.map((item) => {
                  const Icon = item.icon;
                  const active = selectedMethod === item.id;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedMethod(item.id);
                        setProofFile(null);
                        setMessage("");
                      }}
                      className={`flex items-start gap-3 rounded-md border p-3 text-left transition ${active ? "border-[#344035] bg-[#f0f5f0]" : "border-[#d5ded6] hover:bg-[#f8faf8]"}`}
                    >
                      <Icon size={20} className="shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold">{item.name}</p>
                        <p className="mt-1 text-xs text-gray-500">{item.description}</p>
                      </div>
                      <div className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${active ? "border-[#344035]" : "border-gray-300"}`}>
                        {active && <div className="h-2.5 w-2.5 rounded-full bg-[#344035]" />}
                      </div>
                    </button>
                  );
                })}
              </div>

              {selectedMethod === "tf" && (
                <div className="mt-4 space-y-2 rounded-md bg-[#f8faf8] p-4 text-sm">
                  <InfoRow label="Bank" value={bankInfo.bank} />
                  <InfoRow label="Account Number" value={bankInfo.accountNumber} />
                  <InfoRow label="Account Name" value={bankInfo.accountName} />
                  <InfoRow label="Transfer Amount" value={hasPrice ? priceText : "Harga belum tersedia"} />
                </div>
              )}

              {selectedMethod === "qris" && (
                <div className="mt-4 rounded-md bg-[#f8faf8] p-4 text-center">
                  <p className="text-sm font-semibold">Scan QRIS</p>
                  <img src="/foto/qr code.jpg" alt="QRIS" className="mx-auto mt-3 w-48 max-w-full" />
                  <p className="mt-2 text-xs text-gray-500">Scan menggunakan aplikasi pembayaran kamu.</p>
                  <p className="mt-2 text-sm font-semibold">Nominal: {hasPrice ? priceText : "Harga belum tersedia"}</p>
                </div>
              )}

              {selectedMethod && (
                <div className="mt-4">
                  <label htmlFor="payment-proof" className="mb-2 block text-sm font-medium">Upload Payment Proof</label>
                  <div className="rounded-md border border-[#d5ded6] bg-[#f8faf8] p-3">
                    <input
                      id="payment-proof"
                      type="file"
                      accept="image/*"
                      onChange={(event) => {
                        setProofFile(event.target.files?.[0] || null);
                        setMessage("");
                      }}
                      className="block w-full text-sm text-gray-600 file:mr-3 file:rounded file:border-0 file:bg-[#e8f0e9] file:px-3 file:py-2 file:text-sm file:font-medium file:text-[#344035] hover:file:bg-[#dce8de]"
                    />
                  </div>
                  {proofFile && <p className="mt-2 text-xs text-gray-500">File: {proofFile.name}</p>}
                </div>
              )}

              {message && <p className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-600">{message}</p>}
            </section>
          </div>

          <aside className="h-fit rounded-lg border border-[#d5ded6] bg-white p-4 sm:p-5 lg:sticky lg:top-5">
            <h2 className="mb-4 border-b border-[#e8eee9] pb-3 font-bold">Order Summary</h2>

            <div className="flex items-start gap-3">
              <div className="rounded-md bg-[#e8f0e9] p-3"><Trophy size={22} /></div>
              <div className="min-w-0">
                <p className="break-words font-semibold">{tournamentName}</p>
                <p className="mt-2 flex items-start gap-2 text-sm text-gray-500">
                  <MapPin size={15} className="mt-0.5 shrink-0" /> {currentTournament?.alamat || "-"}
                </p>
                <p className="mt-1 flex items-start gap-2 text-sm text-gray-500">
                  <CalendarDays size={15} className="mt-0.5 shrink-0" /> {currentTournament
                    ? `${formatTanggal(currentTournament.tanggal_mulai)} - ${formatTanggal(currentTournament.tanggal_berakhir)}`
                    : "-"}
                </p>
              </div>
            </div>

            <div className="my-4 space-y-3 border-y border-[#e8eee9] py-4">
              <InfoRow label="Registration Type" value={registration?.registrationType === "ganda" ? "Ganda" : "Tunggal"} />
              <InfoRow label="Category" value={categoryName} />
              <InfoRow label="Pemain 1" value={participantName} />
              {registration?.registrationType === "ganda" && <InfoRow label="Pemain 2" value={secondParticipantName} />}
            </div>

            <InfoRow label="Registration Fee" value={hasPrice ? priceText : "-"} />

            <div className="mt-4 rounded-md bg-[#e8f0e9] p-4">
              <p className="text-sm text-gray-500">Total Payment</p>
              <p className="mt-1 text-xl font-bold">{hasPrice ? priceText : "Harga belum tersedia"}</p>
            </div>

            <button
              type="button"
              onClick={handlePayment}
              disabled={!selectedMethod || !registration || !hasPrice}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-md bg-[#344035] p-3 text-sm font-semibold text-white transition hover:bg-[#26372a] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Pay Now <ArrowRight size={16} />
            </button>

            <Link href={`/pendaftaran/${slug}`} className="mt-3 block text-center text-sm text-gray-500 hover:text-[#344035]">
              Cancel Payment
            </Link>
          </aside>
        </div>
      </div>

      <PaymentSuccessModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={() => {
          setIsModalOpen(false);
          router.push("/");
        }}
        participantName={registration?.registrationType === "ganda" ? `${participantName} & ${secondParticipantName}` : participantName}
        tournamentName={tournamentName}
        categoryTitle={categoryName}
        paymentMethodName={method?.name || "-"}
        formattedPrice={hasPrice ? priceText : "Harga belum tersedia"}
      />
    </main>
  );
}

function InfoRow({ icon: Icon, label, value }: { icon?: ElementType; label: string; value: string }) {
  return (
    <div className="mb-3 grid grid-cols-[minmax(0,8rem)_minmax(0,1fr)] items-start gap-3 text-sm last:mb-0">
      <span className="flex items-center gap-2 whitespace-nowrap text-gray-500">
        {Icon && <Icon size={15} className="shrink-0" />}
        {label}
      </span>
      <span className="break-words text-right font-medium">{value}</span>
    </div>
  );
}
