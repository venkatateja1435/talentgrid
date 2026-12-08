import Link from "next/link";
import { ArrowRight, Sparkles, ShieldCheck, Globe, Cpu } from "lucide-react";
import { SITE_CONFIG } from "@/lib/config";

export default function HomePage() {
    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100">
            {/* Navbar */}
            <header className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md">
                <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 font-bold text-white">
                            TG
                        </div>
                        <span className="text-base font-semibold tracking-tight">
                            {SITE_CONFIG.name}
                        </span>
                    </div>

                    <nav className="flex items-center gap-4">
                        <Link
                            href="/login"
                            className="text-xs font-medium text-zinc-400 transition hover:text-zinc-100"
                        >
                            HR Portal
                        </Link>
                        <Link
                            href="/apply"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500"
                        >
                            Apply Now
                            <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                    </nav>
                </div>
            </header>

            {/* Hero Section */}
            <main className="mx-auto max-w-6xl px-6 py-20 text-center sm:py-28">
                <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-medium text-indigo-400">
                    <Sparkles className="h-3.5 w-3.5" />
                    We&apos;re hiring across Bengaluru, Hyderabad & Remote
                </div>

                <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">
                    Build the next generation of{" "}
                    <span className="text-indigo-500">AI-native</span> developer tools.
                </h1>

                <p className="mx-auto mt-6 max-w-2xl text-base text-zinc-400 sm:text-lg">
                    This portal builds high-throughput infrastructure and intelligent
                    workflows for modern engineering teams. Join a small, high-impact
                    team shipping daily.
                </p>

                <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
                    <Link
                        href="/apply"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-indigo-500 sm:w-auto"
                    >
                        Apply for Senior Full-Stack & AI Engineer
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                        href="/login"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/60 px-6 py-3.5 text-sm font-medium text-zinc-300 transition hover:border-zinc-700 hover:bg-zinc-900 sm:w-auto"
                    >
                        Recruiter / HR Sign In
                    </Link>
                </div>

                {/* Highlights */}
                <div className="mt-20 grid grid-cols-1 gap-6 text-left sm:grid-cols-3">
                    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
                        <Cpu className="h-6 w-6 text-indigo-400" />
                        <h2 className="mt-4 text-sm font-semibold">Modern Tech Stack</h2>
                        <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                            Next.js, TypeScript, Node.js, PostgreSQL, and production LLM
                            pipelines with zero legacy bloat.
                        </p>
                    </div>
                    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
                        <Globe className="h-6 w-6 text-emerald-400" />
                        <h2 className="mt-4 text-sm font-semibold">Flexible Work Modes</h2>
                        <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                            Choose Remote, Hybrid, or On-site in Bengaluru and Hyderabad with
                            full relocation support.
                        </p>
                    </div>
                    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
                        <ShieldCheck className="h-6 w-6 text-amber-400" />
                        <h2 className="mt-4 text-sm font-semibold">Transparent Hiring</h2>
                        <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                            AI-assisted resume parsing and a live hiring pipeline tracker so
                            you always know your status.
                        </p>
                    </div>
                </div>
            </main>
        </div>
    );
}
