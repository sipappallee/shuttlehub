import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { getTournamentBySlug } from "@/lib/turnamen-api";
import RegistrationForm from "@/components/RegistrationForm";
import TournamentHero from "@/components/RegistrationHero";
import { IoIosInformationCircle } from "react-icons/io";
import { AiFillCalendar, AiOutlineFileDone } from "react-icons/ai";
import { FaLocationDot, FaCreditCard } from "react-icons/fa6";
import { HiUsers } from "react-icons/hi";
import { RiErrorWarningFill } from "react-icons/ri";
import { TbCircleNumber1Filled, TbCircleNumber2Filled, TbCircleNumber3Filled, TbCircleNumber4Filled, TbCircleNumber5Filled } from "react-icons/tb";
import { IoDocumentTextSharp } from "react-icons/io5";
import Navbar from "@/components/navbar";
import Footer from "@/components/Footer";

export default async function RegistrationPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;

    let event;

    try {
        event = await getTournamentBySlug(slug);
    } catch {
        notFound();
    }

    const now = new Date();
    const registrationStart = new Date(event.start_regist);
    const registrationEnd = new Date(event.end_regist);

    const isRegistrationOpen =
        now >= registrationStart && now <= registrationEnd;

    if (!isRegistrationOpen) {
        redirect(`/tournament/${event.slug}`);
    }

    const formatDate = (date: string) =>
        new Date(date).toLocaleDateString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });

    const formatPrice = (price: number) =>
        new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            maximumFractionDigits: 0,
        }).format(price);

    const classes = event.kelas_turnamen ?? [];

    const ageCategories = [
        ...new Set(classes.map((item) => item.kategori_usia)),
    ];

    const lowestPrice =
        classes.length > 0
            ? Math.min(...classes.map((item) => item.harga))
            : null;

    const imageSrc = event.gambar || "/foto/turnamen.jpg";

    return (
        <main className="min-h-screen bg-[#f4f6f3] text-[#344035]">
            <Navbar />
            <TournamentHero />

            <div className="mx-auto grid max-w-7xl items-start gap-6 px-5 py-8 md:grid-cols-[280px_1fr] md:px-8">
                <aside className="space-y-5">
                    <div className="rounded-md bg-white p-5">
                        <div className="relative mb-5 h-20">
                            <Image
                                src={imageSrc}
                                alt={event.nama}
                                fill
                                className="object-contain"
                                sizes="240px"
                            />
                        </div>

                        <h2 className="flex items-center gap-2 font-semibold">
                            <IoIosInformationCircle size={20} />
                            Event Information
                        </h2>

                        <div className="mt-5 space-y-4 text-sm">
                            <div className="flex gap-3">
                                <AiFillCalendar className="mt-0.5 shrink-0" />
                                <div>
                                    <p className="font-medium">Date</p>
                                    <p className="text-gray-500">
                                        {formatDate(event.tanggal_mulai)} –{" "}
                                        {formatDate(event.tanggal_berakhir)}
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <FaLocationDot className="mt-0.5 shrink-0" />
                                <div>
                                    <p className="font-medium">Location</p>
                                    <p className="text-gray-500">
                                        {event.venue}
                                    </p>
                                    {event.alamat && (
                                        <p className="mt-1 text-xs text-gray-400">
                                            {event.alamat}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <HiUsers className="mt-0.5 shrink-0" />
                                <div>
                                    <p className="font-medium">Age Category</p>
                                    {ageCategories.length > 0 ? (
                                        <p className="text-gray-500">
                                            {ageCategories.join(", ")}
                                        </p>
                                    ) : (
                                        <p className="text-gray-400">
                                            Not specified
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <FaCreditCard className="mt-0.5 shrink-0" />
                                <div>
                                    <p className="font-medium">
                                        Registration Fee
                                    </p>
                                    <p className="text-gray-500">
                                        {lowestPrice !== null
                                            ? `Starts from ${formatPrice(lowestPrice)}`
                                            : "Not specified"}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="mt-5 flex gap-2 bg-[#fff1f1] p-3 text-xs leading-5 text-[#991b1b]">
                            <RiErrorWarningFill
                                size={18}
                                className="mt-0.5 shrink-0"
                            />
                            <p>
                                Make sure all information is correct before
                                submitting the registration form.
                            </p>
                        </div>
                    </div>

                    <div className="rounded-md bg-white p-5">
                        <h2 className="flex items-center gap-2 font-semibold">
                            <IoDocumentTextSharp size={20} />
                            Required Documents
                        </h2>

                        <ul className="mt-5 space-y-3 text-sm text-gray-600">
                            {[
                                "Scan / Photo of Birth Certificate",
                                "Scan / Photo of Family Card",
                                "Passport Photo / Full Body Photo",
                            ].map((item) => (
                                <li
                                    key={item}
                                    className="flex items-start gap-2"
                                >
                                    <span className="text-[#526b57]">✓</span>
                                    {item}
                                </li>
                            ))}
                        </ul>

                        <div className="mt-5 flex gap-2 bg-[#fff1f1] p-3 text-xs leading-5 text-[#991b1b]">
                            <RiErrorWarningFill
                                size={18}
                                className="mt-0.5 shrink-0"
                            />
                            <p>
                                Make sure all required documents are prepared
                                before registering.
                            </p>
                        </div>
                    </div>

                    <div className="rounded-md bg-white p-5">
                        <h2 className="flex items-center gap-2 font-semibold">
                            <AiOutlineFileDone size={20} />
                            Terms and Conditions
                        </h2>

                        <ol className="mt-5 space-y-4 text-sm leading-5 text-gray-600">
                            <li className="flex gap-2">
                                <TbCircleNumber1Filled
                                    size={30}
                                    className="shrink-0"
                                />
                                Participants must register according to the
                                specified age category.
                            </li>

                            <li className="flex gap-2">
                                <TbCircleNumber2Filled
                                    size={30}
                                    className="shrink-0"
                                />
                                Registration is done online through the
                                official ShuttleHub website.
                            </li>

                            <li className="flex gap-2">
                                <TbCircleNumber3Filled
                                    size={30}
                                    className="shrink-0"
                                />
                                Participants must complete all required data
                                and documents.
                            </li>

                            <li className="flex gap-2">
                                <TbCircleNumber4Filled
                                    size={30}
                                    className="shrink-0"
                                />
                                Registration fees will be shown during the
                                payment process.
                            </li>

                            <li className="flex gap-2">
                                <TbCircleNumber5Filled
                                    size={30}
                                    className="shrink-0"
                                />
                                The committee&apos;s decision is final.
                            </li>
                        </ol>
                    </div>
                </aside>

                <RegistrationForm
                    eventName={event.nama}
                    classes={classes}
                />
            </div>
            <Footer />
        </main>
    );
}