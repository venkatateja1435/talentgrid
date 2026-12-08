"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { Application, ApplicationStatus } from "@prisma/client";
import {
    LogOut,
    Users,
    RefreshCw,
    Search,
    Eye,
    X,
    ExternalLink,
    FileText,
    MapPin,
    Phone,
    Mail,
    Briefcase,
    CheckCircle2,
    Clock,
} from "lucide-react";
import { SITE_CONFIG } from "@/lib/config";

const STATUS_OPTIONS: ApplicationStatus[] = [
    "RECEIVED",
    "SCREENING",
    "INTERVIEW",
    "OFFER",
    "REJECTED",
];

const STATUS_STYLES: Record<ApplicationStatus, string> = {
    RECEIVED: "bg-zinc-500/15 text-zinc-300 border-zinc-700",
    SCREENING: "bg-indigo-500/15 text-indigo-400 border-indigo-500/30",
    INTERVIEW: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    OFFER: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    REJECTED: "bg-rose-500/15 text-rose-400 border-rose-500/30",
};

export default function AdminDashboard() {
    const router = useRouter();
    const [applications, setApplications] = useState<Application[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState<ApplicationStatus | "ALL">(
        "ALL"
    );
    const [selectedCandidate, setSelectedCandidate] =
        useState<Application | null>(null);
    const [updatingId, setUpdatingId] = useState<string | null>(null);

    const fetchApplications = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/apply");
            const json = await res.json();
            if (json.success) {
                setApplications(json.data);
            }
        } catch {
            toast.error("Failed to load applications.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchApplications();
    }, []);

    // Close modal on Escape key
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") setSelectedCandidate(null);
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, []);

    const handleStatusChange = async (
        id: string,
        newStatus: ApplicationStatus
    ) => {
        setUpdatingId(id);
        const previous = applications;

        // Optimistic UI update
        setApplications((prev) =>
            prev.map((app) => (app.id === id ? { ...app, status: newStatus } : app))
        );
        if (selectedCandidate?.id === id) {
            setSelectedCandidate((prev) =>
                prev ? { ...prev, status: newStatus } : null
            );
        }

        try {
            const res = await fetch(`/api/apply/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: newStatus }),
            });

            const json = await res.json();
            if (!res.ok) {
                throw new Error(json.message || "Update failed");
            }

            toast.success(`Status updated to ${newStatus}`);
        } catch {
            // Rollback on failure
            setApplications(previous);
            toast.error("Could not update status. Please try again.");
        } finally {
            setUpdatingId(null);
        }
    };

    const handleLogout = async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        toast.success("Signed out");
        router.push("/login");
        router.refresh();
    };

    // Filtered candidates
    const filteredApplications = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return applications.filter((app) => {
            const matchesStatus =
                statusFilter === "ALL" || app.status === statusFilter;
            const matchesQuery =
                !q ||
                app.fullName.toLowerCase().includes(q) ||
                app.email.toLowerCase().includes(q) ||
                app.currentRole.toLowerCase().includes(q) ||
                app.id.toLowerCase().includes(q) ||
                app.skills.some((s) => s.toLowerCase().includes(q));
            return matchesStatus && matchesQuery;
        });
    }, [applications, searchQuery, statusFilter]);

    // Pipeline counts
    const stats = useMemo(() => {
        return {
            total: applications.length,
            screening: applications.filter((a) => a.status === "SCREENING").length,
            interview: applications.filter((a) => a.status === "INTERVIEW").length,
            offer: applications.filter((a) => a.status === "OFFER").length,
        };
    }, [applications]);

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100">
            {/* Top Navbar */}
            <header className="sticky top-0 z-20 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md">
                <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 font-bold text-white">
                            {SITE_CONFIG.shortCode}
                        </div>
                        <div>
                            <h1 className="text-base font-semibold">
                                {SITE_CONFIG.name} ATS
                            </h1>
                            <p className="text-xs text-zinc-400">HR Admin Dashboard</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={fetchApplications}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:bg-zinc-900"
                        >
                            <RefreshCw className="h-3.5 w-3.5" />
                            Refresh
                        </button>
                        <button
                            onClick={handleLogout}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600/15 px-3 py-1.5 text-xs font-medium text-rose-400 transition hover:bg-rose-600/25"
                        >
                            <LogOut className="h-3.5 w-3.5" />
                            Logout
                        </button>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-6 py-8">
                {/* Stats Row */}
                <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
                    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
                        <div className="flex items-center gap-2 text-xs text-zinc-400">
                            <Users className="h-4 w-4 text-zinc-300" />
                            Total Candidates
                        </div>
                        <p className="mt-2 text-2xl font-bold">{stats.total}</p>
                    </div>
                    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
                        <div className="flex items-center gap-2 text-xs text-zinc-400">
                            <Clock className="h-4 w-4 text-indigo-400" />
                            Screening
                        </div>
                        <p className="mt-2 text-2xl font-bold text-indigo-400">
                            {stats.screening}
                        </p>
                    </div>
                    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
                        <div className="flex items-center gap-2 text-xs text-zinc-400">
                            <Briefcase className="h-4 w-4 text-amber-400" />
                            Interviewing
                        </div>
                        <p className="mt-2 text-2xl font-bold text-amber-400">
                            {stats.interview}
                        </p>
                    </div>
                    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
                        <div className="flex items-center gap-2 text-xs text-zinc-400">
                            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                            Offers Extended
                        </div>
                        <p className="mt-2 text-2xl font-bold text-emerald-400">
                            {stats.offer}
                        </p>
                    </div>
                </div>

                {/* Search & Filter Toolbar */}
                <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="relative w-full sm:max-w-sm">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search by name, skill, role, or ID..."
                            className="w-full rounded-lg border border-zinc-800 bg-zinc-900 py-2 pl-9 pr-3 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-indigo-500"
                        />
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                        {(["ALL", ...STATUS_OPTIONS] as const).map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setStatusFilter(tab)}
                                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${statusFilter === tab
                                    ? "bg-indigo-600 text-white"
                                    : "border border-zinc-800 bg-zinc-900/50 text-zinc-400 hover:text-zinc-200"
                                    }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Applications Table */}
                <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/50">
                    {loading ? (
                        <div className="p-10 text-center text-sm text-zinc-400">
                            Loading candidates from PostgreSQL...
                        </div>
                    ) : filteredApplications.length === 0 ? (
                        <div className="p-12 text-center text-sm text-zinc-400">
                            {applications.length === 0 ? (
                                <>
                                    No applications submitted yet. Go to{" "}
                                    <a href="/apply" className="text-indigo-400 underline">
                                        /apply
                                    </a>{" "}
                                    and submit one to see it here.
                                </>
                            ) : (
                                "No candidates match your search or status filter."
                            )}
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-zinc-800 bg-zinc-950/60 text-xs uppercase text-zinc-400">
                                    <tr>
                                        <th className="px-6 py-3.5">Candidate</th>
                                        <th className="px-6 py-3.5">Role & Exp</th>
                                        <th className="px-6 py-3.5">CTC / Notice</th>
                                        <th className="px-6 py-3.5">Skills</th>
                                        <th className="px-6 py-3.5">Status</th>
                                        <th className="px-6 py-3.5 text-right">Details</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-800">
                                    {filteredApplications.map((app) => (
                                        <tr
                                            key={app.id}
                                            className="transition hover:bg-zinc-900/80"
                                        >
                                            <td className="px-6 py-4">
                                                <p className="font-medium text-zinc-100">
                                                    {app.fullName}
                                                </p>
                                                <p className="text-xs text-zinc-400">{app.email}</p>
                                                <p className="mt-0.5 font-mono text-[11px] text-zinc-500">
                                                    {app.id}
                                                </p>
                                            </td>
                                            <td className="px-6 py-4">
                                                <p>{app.currentRole}</p>
                                                <p className="text-xs capitalize text-zinc-400">
                                                    {app.yearsOfExperience} yrs · {app.workMode}
                                                </p>
                                            </td>
                                            <td className="px-6 py-4">
                                                <p>₹{app.expectedCtcLpa} LPA</p>
                                                <p className="text-xs text-zinc-400">
                                                    {app.noticePeriod}
                                                </p>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex max-w-[200px] flex-wrap gap-1">
                                                    {app.skills.slice(0, 3).map((s) => (
                                                        <span
                                                            key={s}
                                                            className="rounded-full bg-indigo-500/15 px-2 py-0.5 text-xs text-indigo-400"
                                                        >
                                                            {s}
                                                        </span>
                                                    ))}
                                                    {app.skills.length > 3 && (
                                                        <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-xs text-zinc-400">
                                                            +{app.skills.length - 3}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <select
                                                    value={app.status}
                                                    disabled={updatingId === app.id}
                                                    onChange={(e) =>
                                                        handleStatusChange(
                                                            app.id,
                                                            e.target.value as ApplicationStatus
                                                        )
                                                    }
                                                    className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-medium outline-none transition disabled:opacity-50 ${STATUS_STYLES[app.status]
                                                        } bg-zinc-950`}
                                                >
                                                    {STATUS_OPTIONS.map((st) => (
                                                        <option
                                                            key={st}
                                                            value={st}
                                                            className="bg-zinc-950 text-zinc-100"
                                                        >
                                                            {st}
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button
                                                    onClick={() => setSelectedCandidate(app)}
                                                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-indigo-500 hover:text-indigo-400"
                                                >
                                                    <Eye className="h-3.5 w-3.5" />
                                                    View
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </main>

            {/* Candidate Detail Modal */}
            {selectedCandidate && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
                    onClick={() => setSelectedCandidate(null)}
                >
                    <div
                        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="flex items-start justify-between border-b border-zinc-800 pb-4">
                            <div>
                                <p className="font-mono text-xs text-indigo-400">
                                    {selectedCandidate.id}
                                </p>
                                <h2 className="mt-1 text-xl font-semibold">
                                    {selectedCandidate.fullName}
                                </h2>
                                <p className="text-sm text-zinc-400">
                                    {selectedCandidate.currentRole} ·{" "}
                                    {selectedCandidate.yearsOfExperience} yrs experience
                                </p>
                            </div>
                            <button
                                onClick={() => setSelectedCandidate(null)}
                                className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Contact & Compensation Grid */}
                        <div className="mt-5 grid grid-cols-1 gap-3 rounded-xl border border-zinc-800 bg-zinc-950/60 p-4 text-sm sm:grid-cols-2">
                            <div className="flex items-center gap-2 text-zinc-300">
                                <Mail className="h-4 w-4 text-zinc-500" />
                                {selectedCandidate.email}
                            </div>
                            <div className="flex items-center gap-2 text-zinc-300">
                                <Phone className="h-4 w-4 text-zinc-500" />
                                {selectedCandidate.phone}
                            </div>
                            <div className="flex items-center gap-2 text-zinc-300">
                                <MapPin className="h-4 w-4 text-zinc-500" />
                                {selectedCandidate.location}
                            </div>
                            <div className="flex items-center gap-2 text-zinc-300">
                                <FileText className="h-4 w-4 text-zinc-500" />
                                {selectedCandidate.resumeFileName || "No resume attached"}
                            </div>
                        </div>

                        <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                            <div className="rounded-lg border border-zinc-800 bg-zinc-950/40 p-3">
                                <p className="text-xs text-zinc-400">Expected CTC</p>
                                <p className="mt-1 text-sm font-semibold">
                                    ₹{selectedCandidate.expectedCtcLpa} LPA
                                </p>
                            </div>
                            <div className="rounded-lg border border-zinc-800 bg-zinc-950/40 p-3">
                                <p className="text-xs text-zinc-400">Notice Period</p>
                                <p className="mt-1 text-sm font-semibold">
                                    {selectedCandidate.noticePeriod}
                                </p>
                            </div>
                            <div className="rounded-lg border border-zinc-800 bg-zinc-950/40 p-3">
                                <p className="text-xs text-zinc-400">Work Mode</p>
                                <p className="mt-1 text-sm font-semibold capitalize">
                                    {selectedCandidate.workMode}
                                </p>
                            </div>
                        </div>

                        {/* Skills */}
                        <div className="mt-5">
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                                Tech Stack
                            </h3>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                                {selectedCandidate.skills.map((skill) => (
                                    <span
                                        key={skill}
                                        className="rounded-full bg-indigo-500/15 px-3 py-1 text-xs font-medium text-indigo-400"
                                    >
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {/* Cover Note */}
                        <div className="mt-5">
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                                Engineering Pitch / Cover Note
                            </h3>
                            <p className="mt-2 rounded-xl border border-zinc-800 bg-zinc-950/60 p-4 text-sm leading-relaxed text-zinc-300">
                                {selectedCandidate.coverNote}
                            </p>
                        </div>

                        {/* External Links */}
                        {(selectedCandidate.githubUrl ||
                            selectedCandidate.linkedinUrl ||
                            selectedCandidate.portfolioUrl) && (
                                <div className="mt-5 flex flex-wrap gap-3">
                                    {selectedCandidate.githubUrl && (
                                        <a
                                            href={selectedCandidate.githubUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:border-indigo-500"
                                        >
                                            GitHub <ExternalLink className="h-3.5 w-3.5" />
                                        </a>
                                    )}
                                    {selectedCandidate.linkedinUrl && (
                                        <a
                                            href={selectedCandidate.linkedinUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:border-indigo-500"
                                        >
                                            LinkedIn <ExternalLink className="h-3.5 w-3.5" />
                                        </a>
                                    )}
                                    {selectedCandidate.portfolioUrl && (
                                        <a
                                            href={selectedCandidate.portfolioUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:border-indigo-500"
                                        >
                                            Portfolio <ExternalLink className="h-3.5 w-3.5" />
                                        </a>
                                    )}
                                </div>
                            )}

                        {/* Modal Footer */}
                        <div className="mt-6 flex items-center justify-between border-t border-zinc-800 pt-4">
                            <div className="flex items-center gap-2">
                                <span className="text-xs text-zinc-400">Pipeline Stage:</span>
                                <select
                                    value={selectedCandidate.status}
                                    onChange={(e) =>
                                        handleStatusChange(
                                            selectedCandidate.id,
                                            e.target.value as ApplicationStatus
                                        )
                                    }
                                    className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium outline-none ${STATUS_STYLES[selectedCandidate.status]
                                        } bg-zinc-950`}
                                >
                                    {STATUS_OPTIONS.map((st) => (
                                        <option
                                            key={st}
                                            value={st}
                                            className="bg-zinc-950 text-zinc-100"
                                        >
                                            {st}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <button
                                onClick={() => setSelectedCandidate(null)}
                                className="rounded-lg bg-zinc-800 px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
