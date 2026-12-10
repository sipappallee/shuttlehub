"use client";

import Image from "next/image";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const router = useRouter();

    async function handleLogin(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setMessage("");
        setLoading(true);

        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/auth/login`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ email, password }),
                }
            );

            const result = await response.json();
            if (!response.ok) {
                setMessage(result.message || "Email atau Password Salah.");
                return;
            }

            if (!result.token) {
                setMessage("Token login tidak ditemukan");
                return;
            }
            
            const role = result.user.role;

            if (role === "admin") {
                localStorage.setItem("token_admin", result.token);
                localStorage.setItem("nama_admin", result.user.name);

                document.cookie = `token_admin=${result.token}; path=/; max-age=86400; samesite=lax`;
                document.cookie = `role_admin=admin; path=/; max-age=86400; samesite=lax`;

                router.push("/admin");

            } else if (role === "wasit") {
                localStorage.setItem("token_wasit", result.token);
                localStorage.setItem("nama_wasit", result.user.name);

                document.cookie = `token_wasit=${result.token}; path=/; max-age=86400; samesite=lax`;
                document.cookie = `role_wasit=wasit; path=/; max-age=86400; samesite=lax`;

                router.push("/wasit");

            } else {
                setMessage("Role akun tidak dikenali.");
            }
        } catch {
            setMessage("Terjadi kendala saat login. Silakan coba kembali.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="grid min-h-screen bg-white lg:grid-cols-2">
            <section className="flex items-center justify-center px-6 py-10 sm:px-12 lg:px-16">
                <div className="w-full max-w-sm">
                    <div className="mb-8 mt-6 text-center">
                        <h1 className="text-3xl font-bold italic text-[#344035]">
                            Welcome Back!
                        </h1>
                        <p className="mt-2 text-sm text-gray-500">
                            Enter your email and password to access your account.
                        </p>
                    </div>

                    <form className="space-y-5" onSubmit={handleLogin}>
                        <div>
                            <label htmlFor="email" className="mb-2 block text-sm font-semibold text-[#344035]">
                                Email
                            </label>
                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter your email"
                                autoComplete="username"
                                required
                                className="w-full rounded-md bg-[#eeeeee] px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#344035]/20"
                            />
                        </div>

                        <div>
                            <label htmlFor="password" className="mb-2 block text-sm font-semibold text-[#344035]">
                                Password
                            </label>
                            <div className="relative">
                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    required
                                    className="w-full rounded-md bg-[#eeeeee] px-4 py-3 pr-11 text-sm outline-none focus:ring-2 focus:ring-[#344035]/20"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <div className="flex items-center justify-between gap-3 text-xs">
                            <label className="flex cursor-pointer items-center gap-2 text-gray-600">
                                <input
                                    type="checkbox"
                                    checked={rememberMe}
                                    onChange={(e) => setRememberMe(e.target.checked)}
                                    className="accent-[#344035]"
                                />
                                Remember me
                            </label>
                        </div>

                        {message && (
                            <p
                                role="alert"
                                className="rounded-md bg-red-50 p-3 text-sm text-red-600"
                            >
                                {message}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full rounded-md bg-[#344035] py-3 text-sm font-semibold text-white transition hover:bg-[#26372a] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading ? "Signing In..." : "Sign In"}
                        </button>
                    </form>
                </div>
            </section>

            <section className="relative hidden min-h-screen items-center justify-center lg:flex">
                <div className="relative h-[500px] w-[85%] max-w-[500px] overflow-hidden rounded-[30px]">
                    <Image
                        src="/foto/badmin.png"
                        alt="Pemain badminton"
                        fill
                        priority
                        sizes="500px"
                        className="object-cover"
                    />
                </div>
            </section>
        </main>
    );
}