"use client";

import { MoveLeft, MoveRight } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { TbCircleNumber1Filled, TbCircleNumber3Filled, TbCircleNumber4Filled, TbCircleNumber5Filled, TbCircleNumber6Filled, TbCircleNumber7Filled, TbCircleNumber8Filled } from "react-icons/tb";
import { RiFileUserFill } from "react-icons/ri";
import type { KelasTurnamenApi } from "@/lib/turnamen-api";
import { createRegistration, uploadParticipantDocument, type PesertaPayload, type DokumenPeserta } from "@/lib/registration-api";

type Props = {
    eventName: string;
    classes: KelasTurnamenApi[];
};

type RegistrationType = "tunggal" | "ganda";
type ParticipantPrefix = "p1" | "p2";

const inputClass = "w-full rounded-md border border-[#d5ded6] bg-white px-3 py-2 text-xs text-[#344035] outline-none focus:border-[#344035] focus:ring-1 focus:ring-[#344035]";

const fileClass = "block w-full text-[10px] text-gray-500 file:mr-2 file:rounded-md file:border-0 file:bg-[#e8f0e9] file:px-3 file:py-2 file:text-xs file:font-medium file:text-[#344035]";

const doubleCategories = ["Ganda Putra", "Ganda Putri", "Ganda Campuran"];

function Field({
    label,
    required,
    children,
}: {
    label: string;
    required?: boolean;
    children: ReactNode;
}) {
    return (
        <label className="block min-w-0 space-y-1">
            <span className="text-xs font-medium text-[#344035]">
                {label}
                {required && <span className="ml-1 text-red-500">*</span>}
            </span>
            {children}
        </label>
    );
}

function Section({
    icon,
    title,
    children,
}: {
    icon: ReactNode;
    title: string;
    children: ReactNode;
}) {
    return (
        <section className="rounded-lg border border-[#d5ded6] bg-white p-4 md:p-5">
            <h2 className="mb-5 flex items-center gap-2 text-sm font-bold text-[#344035]">
                {icon}
                {title}
            </h2>
            {children}
        </section>
    );
}

function ParticipantForm({ prefix }: { prefix: ParticipantPrefix }) {
    function checkFileSize(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];

        if (file && file.size > 2 * 1024 * 1024) {
            alert("Ukuran file maksimal 2 MB.");
            event.target.value = "";
        }
    }

    function fileInput(name: string, accept: string, required = false) {
        return (
            <div className="rounded-md border border-dashed border-[#b9c9bb] bg-[#f8faf8] p-3">
                <input
                    name={`${prefix}${name}`}
                    type="file"
                    accept={accept}
                    onChange={checkFileSize}
                    className={fileClass}
                    required={required}
                />
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <Section icon={<TbCircleNumber1Filled size={24} />} title="Data Pribadi">
                <div className="grid gap-4 sm:grid-cols-3">
                    <Field label="Nama Lengkap" required>
                        <input name={`${prefix}fullName`} placeholder="Masukan Nama lengkap" className={inputClass} required />
                    </Field>

                    <Field label="Nama Panggilan" required>
                        <input name={`${prefix}nickname`} placeholder="Masukan Nama Panggilan" className={inputClass} required />
                    </Field>

                    <Field label="Jenis Kelamin" required>
                        <div className="flex items-center gap-6 pt-1">
                            {[
                                { label: "Laki Laki", value: "L" },
                                { label: "Perempuan", value: "P" },
                            ].map((gender) => (
                                <label key={gender.value} className="flex items-center gap-2 text-sm text-[#344035]">
                                    <input
                                        type="radio"
                                        name={`${prefix}gender`}
                                        value={gender.value}
                                        className="h-[18px] w-[18px] accent-[#344035]"
                                        required={gender.value === "L"}
                                    />
                                    {gender.label}
                                </label>
                            ))}
                        </div>
                    </Field>

                    <Field label="Tempat Lahir" required>
                        <input name={`${prefix}place`} placeholder="Masukan Tempat" className={inputClass} required />
                    </Field>

                    <Field label="Tanggal Lahir" required>
                        <input name={`${prefix}dateOfBirth`} type="date" className={inputClass} required />
                    </Field>

                    <Field label="Nomor Induk Kependudukan" required>
                        <input
                            name={`${prefix}nik`}
                            inputMode="numeric"
                            pattern="[0-9]{16}"
                            maxLength={16}
                            placeholder="Masukan 16 digit NIK"
                            className={inputClass}
                            required
                        />
                    </Field>
                </div>
            </Section>

            <Section icon={<TbCircleNumber3Filled size={24} />} title="Kontak & Alamat">
                <div className="space-y-4">
                    <Field label="Alamat Lengkap" required>
                        <textarea name={`${prefix}address`} rows={3} placeholder="Masukan Alamat" className={inputClass} required />
                    </Field>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Nomor Telepon / WhatsApp" required>
                            <input name={`${prefix}contactPhone`} type="tel" placeholder="08xxxxxxxxxx" className={inputClass} required />
                        </Field>

                        <Field label="Alamat Email" required>
                            <input name={`${prefix}email`} type="email" placeholder="example@email.com" className={inputClass} required />
                        </Field>
                    </div>
                </div>
            </Section>

            <Section icon={<TbCircleNumber4Filled size={24} />} title="Data Pendidikan & Klub">
                <div className="grid gap-4 sm:grid-cols-3">
                    <Field label="Pendidikan Terakhir" required>
                        <select name={`${prefix}education`} defaultValue="" className={inputClass} required>
                            <option value="" disabled>Pilih Pendidikan</option>
                            {["SD", "SMP", "SMA/SMK", "D1/D2/D3", "S1", "S2", "S3"].map((item) => (
                                <option key={item} value={item}>{item}</option>
                            ))}
                        </select>
                    </Field>

                    <Field label="Nama Klub / Organisasi">
                        <input name={`${prefix}club`} placeholder="Masukan Nama Klub (optional)" className={inputClass} />
                    </Field>

                    <Field label="Nama Pelatih">
                        <input name={`${prefix}trainer`} placeholder="Masukan Nama Pelatih (optional)" className={inputClass} />
                    </Field>
                </div>
            </Section>

            <Section icon={<TbCircleNumber5Filled size={24} />} title="Data Orang Tua">
                <div className="grid gap-4 sm:grid-cols-3">
                    <Field label="Nama Lengkap Ayah" required>
                        <input name={`${prefix}fatherName`} placeholder="Masukan Nama lengkap" className={inputClass} required />
                    </Field>

                    <Field label="Pekerjaan Ayah" required>
                        <input name={`${prefix}fatherWork`} placeholder="Masukan Pekerjaan" className={inputClass} required />
                    </Field>

                    <Field label="Nomor Telepon Ayah" required>
                        <input name={`${prefix}fatherPhone`} type="tel" placeholder="08xxxxxxxxxx" className={inputClass} required />
                    </Field>

                    <Field label="Nama Lengkap Ibu" required>
                        <input name={`${prefix}motherName`} placeholder="Masukan Nama lengkap" className={inputClass} required />
                    </Field>

                    <Field label="Pekerjaan Ibu" required>
                        <input name={`${prefix}motherWork`} placeholder="Masukan Pekerjaan" className={inputClass} required />
                    </Field>

                    <Field label="Nomor Telepon Ibu" required>
                        <input name={`${prefix}motherPhone`} type="tel" placeholder="08xxxxxxxxxx" className={inputClass} required />
                    </Field>
                </div>
            </Section>

            <Section icon={<TbCircleNumber6Filled size={24} />} title="Prestasi Badminton (Jika Ada)">
                <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Sejarah Kejuaraan">
                        <textarea name={`${prefix}achievementHistory`} rows={3} placeholder="Ceritakan singkat sejarah kejuaraan (Jika ada)" className={inputClass} />
                    </Field>

                    <Field label="Peringkat atau Prestasi Tertinggi">
                        <input name={`${prefix}achievement`} placeholder="Contoh: Juara 1 Tingkat Nasional" className={inputClass} />
                    </Field>
                </div>
            </Section>

            <Section icon={<TbCircleNumber7Filled size={24} />} title="Dokumen Pendukung">
                <p className="mb-2 text-[12px] text-gray-500">
                    Unggah file PDF, JPG, PNG, atau WEBP. Ukuran maksimum: 2 MB per file.
                </p>

                <div className="grid gap-3 sm:grid-cols-3">
                    <Field label="Akta Kelahiran" required>
                        {fileInput("identityDocument", ".pdf,.jpg,.jpeg,.png,.webp", true)}
                    </Field>

                    <Field label="Kartu Keluarga" required>
                        {fileInput("familyCard", ".pdf,.jpg,.jpeg,.png,.webp", true)}
                    </Field>

                    <Field label="Foto Atlet" required>
                        {fileInput("athletePhoto", ".jpg,.jpeg,.png,.webp", true)}
                    </Field>
                </div>
            </Section>
        </div>
    );
}

export default function RegistrationForm({ eventName, classes }: Props) {
    const router = useRouter();
    const { slug } = useParams<{ slug: string }>();
    const formRef = useRef<HTMLFormElement>(null);

    const [registrationType, setRegistrationType] = useState<RegistrationType>("tunggal");
    const [eventCategory, setEventCategory] = useState("");
    const [currentStep, setCurrentStep] = useState<1 | 2>(1);
    const [selectedAge, setSelectedAge] = useState("");

    const selectedClasses = classes.filter(
        (item) => item.sektor === eventCategory
    );

    console.log("Sektor dipilih:", eventCategory);
    console.log("Semua sektor:", classes.map((item) => item.sektor));
    console.log("Kelas sesuai sektor:", selectedClasses);
    console.log("Data kelas:", classes);

    function handleRegistrationTypeChange(type: RegistrationType) {
        setRegistrationType(type);
        setCurrentStep(1);
        setSelectedAge("");

        if (type === "tunggal" && doubleCategories.includes(eventCategory)) {
            setEventCategory(eventCategory === "Ganda Putri" ? "Tunggal Putri" : "Tunggal Putra");
        }

        if (type === "ganda") {
            if (eventCategory === "Tunggal Putri") {
                setEventCategory("Ganda Putri");
            } else if (!eventCategory || eventCategory === "Tunggal Putra") {
                setEventCategory("Ganda Putra");
            }
        }
    }

    function handleEventCategoryChange(value: string) {
        setEventCategory(value);
        setCurrentStep(1);
        setSelectedAge("");
        setRegistrationType(doubleCategories.includes(value) ? "ganda" : "tunggal");
    }

    function validateParticipant(prefix: ParticipantPrefix) {
        const form = formRef.current;
        if (!form) return false;

        const fields = Array.from(
            form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
                "input, select, textarea"
            )
        ).filter((field) => field.name.startsWith(prefix) && field.required && field.type !== "hidden");

        for (const field of fields) {
            if (!field.checkValidity()) {
                field.reportValidity();
                field.focus();
                return false;
            }
        }

        return true;
    }

    function goToSecondParticipant() {
        if (!validateParticipant("p1")) return;

        setCurrentStep(2);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!eventCategory) {
            alert("Silakan pilih kategori pertandingan terlebih dahulu.");
            return;
        }

        if (registrationType === "ganda" && currentStep === 1) {
            goToSecondParticipant();
            return;
        }

        if (!validateParticipant("p1")) {
            setCurrentStep(1);
            return;
        }

        if (registrationType === "ganda" && !validateParticipant("p2")) {
            setCurrentStep(2);
            return;
        }

        const formData = new FormData(event.currentTarget);

        function getParticipant(prefix: ParticipantPrefix): PesertaPayload {
            const participant: Record<string, string> = {
                foto_akte: "pending",
                foto_kk: "pending",
                foto_peserta: "pending",
            };

            const fieldMapping: Record<string, string> = {
                fullName: "nama_lengkap",
                nickname: "nama_panggilan",
                gender: "jenis_kelamin",
                place: "tempat_lahir",
                dateOfBirth: "tanggal_lahir",
                nik: "nik",
                address: "alamat",
                contactPhone: "nomor_tlp",
                email: "email",
                education: "pendidikan_terakhir",
                club: "nama_klub",
                trainer: "nama_pelatih",
                fatherName: "nama_ayah",
                fatherWork: "pekerjaan_ayah",
                fatherPhone: "nomor_tlp_ayah",
                motherName: "nama_ibu",
                motherWork: "pekerjaan_ibu",
                motherPhone: "nomor_tlp_ibu",
                achievementHistory: "riwayat_pertandingan",
                achievement: "pencapaian_tertinggi",
            };

            formData.forEach((value, key) => {
                if (!key.startsWith(prefix) || typeof value !== "string") return;

                const fieldName = key.slice(prefix.length);
                const backendField = fieldMapping[fieldName];

                if (backendField) participant[backendField] = value;
            });

            return participant as unknown as PesertaPayload;
        }

        const participant1 = getParticipant("p1");
        const participant2 = registrationType === "ganda" ? getParticipant("p2") : null;
        const participants: PesertaPayload[] = participant2 ? [participant1, participant2] : [participant1];

        const getParticipantFiles = (prefix: ParticipantPrefix) => ({
            foto_akte: formData.get(`${prefix}identityDocument`) as File,
            foto_kk: formData.get(`${prefix}familyCard`) as File,
            foto_peserta: formData.get(`${prefix}athletePhoto`) as File,
        });

        const participantFiles = [
            getParticipantFiles("p1"),
            ...(participant2 ? [getParticipantFiles("p2")] : []),
        ];

        console.log("File peserta:", participantFiles);

        const selectedClass = classes.find(
            (item) =>
                item.sektor === eventCategory &&
                item.kategori_usia === selectedAge
        );

        if (!selectedClass) {
            alert("Kategori pertandingan tidak tersedia.");
            return;
        }

        const turnamenId = selectedClass.turnamen_id;
        const payload = { kelas_turnamen_id: selectedClass.id, peserta: participants };

        console.log("Payload pendaftaran:", payload);

        const registrationData = {
            ...participant1,
            kelas_turnamen_id: selectedClass.id,
            tournamentName: eventName,
            eventCategory,
            registrationType,
            participants,
            dataApproval: formData.get("dataApproval") === "on",
            termsApproval: formData.get("termsApproval") === "on",
        };

        try {
            const result = await createRegistration(turnamenId, selectedClass.id, participants);
            const pendaftaranId = result.data.pendaftaran.id;

            for (let i = 0; i < participants.length; i++) {
                const pesertaId = result.data.peserta[i].id;
                const files = participantFiles[i];

                const documents: { tipe: DokumenPeserta; file: File }[] = [
                    { tipe: "foto_akte", file: files.foto_akte },
                    { tipe: "foto_kk", file: files.foto_kk },
                    { tipe: "foto_peserta", file: files.foto_peserta },
                ];

                for (const document of documents) {
                    await uploadParticipantDocument(pendaftaranId, pesertaId, document.tipe, document.file);
                }
            }

            sessionStorage.setItem(
                "registrationData",
                JSON.stringify({
                    ...registrationData,
                    pendaftaranId,
                    kodePendaftaran: result.data.pendaftaran.kode_pendaftaran,
                })
            );

            router.push(`/pendaftaran/${slug}/payment`);
        } catch (error) {
            console.error("Gagal melakukan pendaftaran:", error);
            alert(error instanceof Error ? error.message : "Terjadi kesalahan saat pendaftaran.");
        }
    }

    return (
        <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="rounded-lg border border-[#d5ded6] bg-white p-4 md:p-5">
                <div className="flex items-center gap-4">
                    <RiFileUserFill size={40} className="shrink-0 text-[#344035]" />

                    <div className="flex-1">
                        <h2 className="text-sm font-bold text-[#344035]">Formulir Pendaftaran Peserta</h2>
                        <p className="mt-1 text-xs text-gray-600">Harap lengkapi data peserta dengan benar.</p>
                    </div>

                    <span className="shrink-0 text-xs text-red-600">* Wajib</span>
                </div>
            </div>

            <Section icon={<TbCircleNumber1Filled size={24} />} title="Tipe Pendaftaran">
                <div className="grid gap-3 sm:grid-cols-2">
                    {([
                        { id: "tunggal", title: "Tunggal", description: "Pendaftaran satu peserta" },
                        { id: "ganda", title: "Ganda", description: "Pendaftaran dua peserta" },
                    ] as const).map((type) => (
                        <button
                            key={type.id}
                            type="button"
                            onClick={() => handleRegistrationTypeChange(type.id)}
                            className={`rounded-lg border p-4 text-left transition ${registrationType === type.id
                                ? "border-[#344035] bg-[#e8f0e9]"
                                : "border-[#d5ded6] bg-white"
                                }`}
                        >
                            <span className="block text-sm font-bold text-[#344035]">{type.title}</span>
                            <span className="mt-1 block text-xs text-gray-600">{type.description}</span>
                        </button>
                    ))}
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <Field label="Sektor" required>
                        <select
                            name="eventCategory"
                            value={eventCategory}
                            onChange={(event) => handleEventCategoryChange(event.target.value)}
                            className={inputClass}
                            required
                        >
                            <option value="" disabled>Pilih sektor</option>
                            {["Tunggal Putra", "Tunggal Putri", ...doubleCategories].map((category) => (
                                <option key={category} value={category}>{category}</option>
                            ))}
                        </select>
                    </Field>

                    <Field label="Kategori Usia" required>
                        <select
                            name="ageCategory"
                            value={selectedAge}
                            onChange={(event) => setSelectedAge(event.target.value)}
                            className={inputClass}
                            required
                        >
                            <option value="" disabled>Pilih kategori usia</option>
                            {[...new Set(selectedClasses.map((item) => item.kategori_usia))].map((age) => (
                                <option key={age} value={age}>{age}</option>
                            ))}
                        </select>
                    </Field>
                </div>
            </Section>

            {registrationType === "ganda" && (
                <div className="grid grid-cols-2 gap-3">
                    {([1, 2] as const).map((step) => (
                        <button
                            key={step}
                            type="button"
                            onClick={() => {
                                if (step === 1 || validateParticipant("p1")) setCurrentStep(step);
                            }}
                            className={`rounded-lg border p-4 text-left transition ${currentStep === step
                                ? "border-[#344035] bg-[#344035] text-white"
                                : "border-[#d5ded6] bg-white text-[#344035]"
                                }`}
                        >
                            <span className="block text-xs opacity-75">Langkah {step}</span>
                            <span className="text-sm font-semibold">Form Peserta {step}</span>
                        </button>
                    ))}
                </div>
            )}

            <div className={currentStep === 1 ? "space-y-4" : "hidden"}>
                <ParticipantForm prefix="p1" />

                <Section icon={<TbCircleNumber8Filled size={24} />} title="Persetujuan">
                    <div className="space-y-3 text-xs leading-5 text-gray-600">
                        <label className="flex items-start gap-2">
                            <input name="dataApproval" type="checkbox" required className="mt-1 accent-[#344035]" />
                            <span>Saya mengkonfirmasi bahwa informasi yang diberikan akurat.</span>
                        </label>

                        <label className="flex items-start gap-2">
                            <input name="termsApproval" type="checkbox" required className="mt-1 accent-[#344035]" />
                            <span>
                                Saya telah membaca dan menyetujui yang berlaku{" "}
                                <span className="font-semibold text-[#344035]">Syarat dan Ketentuan</span>.
                            </span>
                        </label>
                    </div>
                </Section>
            </div>

            {registrationType === "ganda" && (
                <div className={currentStep === 2 ? "space-y-4" : "hidden"}>
                    <ParticipantForm prefix="p2" />
                </div>
            )}

            <div className="flex items-center justify-between gap-3 rounded-lg border border-[#d5ded6] bg-white p-4">
                {registrationType === "ganda" && currentStep === 2 ? (
                    <button
                        type="button"
                        onClick={() => {
                            setCurrentStep(1);
                            window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className="flex items-center gap-2 rounded-md border border-[#d5ded6] px-4 py-3 text-xs font-semibold text-[#344035] transition hover:bg-[#f5f8f5]"
                    >
                        <MoveLeft size={16} />
                        Kembali
                    </button>
                ) : (
                    <span className="text-xs text-gray-500">
                        {registrationType === "ganda" ? "Langkah 1 dari 2" : "Form peserta"}
                    </span>
                )}

                {registrationType === "ganda" && currentStep === 1 ? (
                    <button
                        type="button"
                        onClick={goToSecondParticipant}
                        className="flex items-center gap-2 rounded-md bg-[#344035] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#26372a]"
                    >
                        Peserta Berikutnya
                        <MoveRight size={16} />
                    </button>
                ) : (
                    <button
                        type="submit"
                        className="flex items-center gap-2 rounded-md bg-[#344035] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#26372a]"
                    >
                        Lanjut ke Pembayaran
                        <MoveRight size={16} />
                    </button>
                )}
            </div>
        </form>
    );
}
