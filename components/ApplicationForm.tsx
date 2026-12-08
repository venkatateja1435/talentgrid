"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
    Sun,
    Moon,
    Sparkles,
    Upload,
    CheckCircle2,
    Circle,
    Search,
    Plus,
    X,
    ArrowRight,
    ArrowLeft,
    Edit2,
    Briefcase,
    Building2,
    Globe,
    Loader2,
    FileText,
    ShieldCheck,
    RotateCcw,
} from "lucide-react";
import {
    applicationSchema,
    STEP_FIELDS,
    type ApplicationFormValues,
} from "@/lib/schemas/application";
import type { PipelineStage } from "@/types/application";
import { FormSkeleton } from "@/components/ui/form-skeleton";

const DEFAULT_SKILLS = [
    "Next.js",
    "React",
    "TypeScript",
    "Node.js",
    "Tailwind CSS",
    "PostgreSQL",
    "GraphQL",
    "Docker",
    "AWS",
    "Python",
    "LangChain",
    "Redis",
    "Kubernetes",
    "System Design",
];

const INITIAL_VALUES: ApplicationFormValues = {
    fullName: "",
    email: "",
    phone: "",
    location: "",
    resumeFileName: null,
    currentRole: "",
    yearsOfExperience: "",
    expectedCtcLpa: "",
    noticePeriod: "30 Days",
    githubUrl: "",
    linkedinUrl: "",
    portfolioUrl: "",
    skills: [],
    workMode: "hybrid",
    willingToRelocate: true,
    coverNote: "",
    consent: false,
};

const STEPS = [
    { number: 1, label: "Profile & Resume" },
    { number: 2, label: "Tech & Experience" },
    { number: 3, label: "Preferences" },
    { number: 4, label: "Review" },
];

const MAX_COVER_NOTE_CHARS = 500;

export default function ApplicationForm() {
    const [darkMode, setDarkMode] = useState(true);
    const [isInitialLoading, setIsInitialLoading] = useState(true);
    const [currentStep, setCurrentStep] = useState(1);
    const [isParsingResume, setIsParsingResume] = useState(false);
    const [skillQuery, setSkillQuery] = useState("");
    const [submittedId, setSubmittedId] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        watch,
        setValue,
        reset,
        trigger,
        formState: { errors, isSubmitting },
    } = useForm<ApplicationFormValues>({
        resolver: zodResolver(applicationSchema),
        defaultValues: INITIAL_VALUES,
        mode: "onTouched",
    });

    // Watch dynamic fields
    const formValues = watch();

    useEffect(() => {
        const timer = setTimeout(() => setIsInitialLoading(false), 800);
        return () => clearTimeout(timer);
    }, []);

    // Simulated AI Resume Auto-Fill
    const handleSimulateAiAutoFill = () => {
        setIsParsingResume(true);
        const toastId = toast.loading("Parsing resume with AI...");

        setTimeout(() => {
            reset({
                fullName: "Arjun Reddy",
                email: "arjun.reddy@devmail.in",
                phone: "+91 98765 43210",
                location: "Hyderabad, Telangana",
                resumeFileName: "Arjun_Reddy_FullStack_AI_2026.pdf",
                currentRole: "Senior Software Engineer",
                yearsOfExperience: "4.5",
                expectedCtcLpa: "28",
                noticePeriod: "30 Days",
                githubUrl: "https://github.com/arjunreddy-dev",
                linkedinUrl: "https://linkedin.com/in/arjunreddy-dev",
                portfolioUrl: "https://arjunreddy.vercel.app",
                skills: [
                    "Next.js",
                    "React",
                    "TypeScript",
                    "Node.js",
                    "PostgreSQL",
                    "AWS",
                    "LangChain",
                ],
                workMode: "hybrid",
                willingToRelocate: true,
                coverNote:
                    "Over the last 4+ years, I have architected low-latency Next.js and Node.js applications serving 500k+ monthly users, along with LLM-powered workflow automation. Excited to build scalable AI-native developer tools at job.",
                consent: true,
            });
            setIsParsingResume(false);
            toast.success("Resume parsed & all fields auto-filled!", { id: toastId });
        }, 1000);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setValue("resumeFileName", file.name, { shouldValidate: true });
            toast.info(`Attached: ${file.name}`);
        }
    };

    // Skill selector helpers
    const filteredSkills = useMemo(() => {
        const q = skillQuery.trim().toLowerCase();
        return DEFAULT_SKILLS.filter(
            (s) => s.toLowerCase().includes(q) && !formValues.skills.includes(s)
        );
    }, [skillQuery, formValues.skills]);

    const toggleSkill = (skill: string) => {
        const exists = formValues.skills.includes(skill);
        const updated = exists
            ? formValues.skills.filter((s) => s !== skill)
            : [...formValues.skills, skill];
        setValue("skills", updated, { shouldValidate: true });
    };

    const handleAddCustomSkill = () => {
        const trimmed = skillQuery.trim();
        if (!trimmed) return;
        if (
            !formValues.skills.some((s) => s.toLowerCase() === trimmed.toLowerCase())
        ) {
            setValue("skills", [...formValues.skills, trimmed], {
                shouldValidate: true,
            });
        }
        setSkillQuery("");
    };

    // Step-by-step validation using React Hook Form's trigger()
    const handleNext = async () => {
        const fieldsToValidate = STEP_FIELDS[currentStep];
        const isValid = await trigger(fieldsToValidate);

        if (!isValid) {
            toast.error("Please fix the highlighted fields before continuing.");
            return;
        }
        setCurrentStep((prev) => Math.min(prev + 1, 4));
    };

    const handleBack = () => {
        setCurrentStep((prev) => Math.max(prev - 1, 1));
    };

    // Final Form Submit (only runs if entire Zod schema passes)
    const onSubmit = async (data: ApplicationFormValues) => {
        const toastId = toast.loading("Submitting your application...");

        try {
            const res = await fetch("/api/apply", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });

            const result = await res.json();

            if (!res.ok) {
                toast.error(result.message || "Submission failed. Please check inputs.", {
                    id: toastId,
                });
                return;
            }

            setSubmittedId(result.applicationId);
            toast.success(`Application submitted! ID: ${result.applicationId}`, {
                id: toastId,
            });
        } catch {
            toast.error("Network error. Please try again.", { id: toastId });
        }
    };


    const handleReset = () => {
        reset(INITIAL_VALUES);
        setCurrentStep(1);
        setSubmittedId(null);
    };

    const pipelineStages: PipelineStage[] = [
        {
            id: "received",
            title: "Application Received",
            subtitle: "Profile & resume logged in job ATS",
            status: "completed",
        },
        {
            id: "screening",
            title: "AI & Recruiter Screening",
            subtitle: "In progress — estimated response within 48 hours",
            status: "active",
        },
        {
            id: "tech",
            title: "Technical Deep Dive",
            subtitle: "60-min live TypeScript, Next.js & Architecture round",
            status: "upcoming",
        },
        {
            id: "system-design",
            title: "AI Systems & Founder Chat",
            subtitle: "Product thinking, scalability & team culture fit",
            status: "upcoming",
        },
        {
            id: "offer",
            title: "Offer & Onboarding",
            subtitle: "Compensation breakdown & joining formalities",
            status: "upcoming",
        },
    ];

    if (isInitialLoading) {
        return (
            <FormSkeleton
                darkMode={darkMode}
                fields={4}
                columns={2}
                showHeader
                showStepper
                showDropzone
            />
        );
    }

    const theme = {
        page: darkMode ? "bg-zinc-950 text-zinc-100" : "bg-zinc-50 text-zinc-900",
        card: darkMode
            ? "bg-zinc-900/80 border-zinc-800"
            : "bg-white border-zinc-200 shadow-sm",
        subCard: darkMode
            ? "bg-zinc-950/70 border-zinc-800"
            : "bg-zinc-50 border-zinc-200",
        input: darkMode
            ? "bg-zinc-950 border-zinc-800 text-zinc-100 placeholder:text-zinc-500 focus:border-indigo-500"
            : "bg-white border-zinc-300 text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-600",
        muted: darkMode ? "text-zinc-400" : "text-zinc-500",
        border: darkMode ? "border-zinc-800" : "border-zinc-200",
    };

    return (
        <div className={`min-h-screen transition-colors duration-200 ${theme.page}`}>
            {/* Header */}
            <header
                className={`sticky top-0 z-20 border-b backdrop-blur-md ${theme.border} ${darkMode ? "bg-zinc-950/80" : "bg-white/80"}`}
            >
                <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4 sm:px-6">
                    <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 font-bold text-white shadow-sm">
                            TG
                        </div>
                        <div>
                            <h1 className="text-sm font-semibold tracking-tight sm:text-base">
                                TalentGrid
                            </h1>
                            <p className={`text-xs ${theme.muted}`}>
                                Senior Full-Stack & AI Engineer · Bengaluru / Hyderabad / Remote
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => setDarkMode((prev) => !prev)}
                        className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${theme.border} ${darkMode
                            ? "text-zinc-300 hover:bg-zinc-900"
                            : "text-zinc-700 hover:bg-zinc-100"
                            }`}
                    >
                        {darkMode ? (
                            <>
                                <Sun className="h-3.5 w-3.5 text-amber-400" />
                                <span>Light</span>
                            </>
                        ) : (
                            <>
                                <Moon className="h-3.5 w-3.5 text-indigo-600" />
                                <span>Dark</span>
                            </>
                        )}
                    </button>
                </div>
            </header>

            <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
                {submittedId ? (
                    /* Hiring Pipeline Tracker */
                    <section className={`rounded-2xl border p-6 sm:p-8 ${theme.card}`}>
                        <div
                            className={`flex flex-col justify-between gap-4 border-b pb-6 sm:flex-row sm:items-center ${theme.border}`}
                        >
                            <div>
                                <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-500">
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    Application Submitted
                                </div>
                                <h2 className="mt-3 text-2xl font-semibold tracking-tight">
                                    Thanks for applying, {formValues.fullName}!
                                </h2>
                                <p className={`mt-1 text-sm ${theme.muted}`}>
                                    Confirmation sent to{" "}
                                    <span className="font-medium text-indigo-500">
                                        {formValues.email}
                                    </span>
                                </p>
                            </div>
                            <div
                                className={`rounded-xl border px-4 py-3 text-left sm:text-right ${theme.subCard}`}
                            >
                                <p className={`text-xs uppercase tracking-wider ${theme.muted}`}>
                                    Application ID
                                </p>
                                <p className="mt-0.5 font-mono text-sm font-semibold">
                                    {submittedId}
                                </p>
                            </div>
                        </div>

                        <div className="mt-8">
                            <h3 className="text-sm font-semibold uppercase tracking-wider text-indigo-500">
                                Live Hiring Pipeline Tracker
                            </h3>
                            <ol className="mt-5 space-y-5">
                                {pipelineStages.map((stage, idx) => (
                                    <li key={stage.id} className="flex items-start gap-4">
                                        <div className="flex flex-col items-center">
                                            {stage.status === "completed" ? (
                                                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                                            ) : stage.status === "active" ? (
                                                <span className="relative flex h-5 w-5 items-center justify-center">
                                                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-indigo-400 opacity-60" />
                                                    <span className="relative inline-flex h-3 w-3 rounded-full bg-indigo-500" />
                                                </span>
                                            ) : (
                                                <Circle className={`h-5 w-5 ${theme.muted}`} />
                                            )}
                                            {idx < pipelineStages.length - 1 && (
                                                <div
                                                    className={`mt-1 h-8 w-px ${stage.status === "completed"
                                                        ? "bg-emerald-500/50"
                                                        : darkMode
                                                            ? "bg-zinc-800"
                                                            : "bg-zinc-200"
                                                        }`}
                                                />
                                            )}
                                        </div>
                                        <div className="pb-1">
                                            <p className="text-sm font-semibold">{stage.title}</p>
                                            <p className={`text-xs ${theme.muted}`}>
                                                {stage.subtitle}
                                            </p>
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        </div>

                        <div className={`mt-8 flex justify-end border-t pt-6 ${theme.border}`}>
                            <button
                                type="button"
                                onClick={handleReset}
                                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500"
                            >
                                <RotateCcw className="h-4 w-4" />
                                Submit Another Application
                            </button>
                        </div>
                    </section>
                ) : (
                    <>
                        {/* Stepper */}
                        <nav aria-label="Progress" className="mb-8">
                            <ol className="grid grid-cols-4 gap-2 sm:gap-4">
                                {STEPS.map((step) => {
                                    const isActive = step.number === currentStep;
                                    const isCompleted = step.number < currentStep;
                                    return (
                                        <li key={step.number}>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (step.number < currentStep)
                                                        setCurrentStep(step.number);
                                                }}
                                                disabled={step.number > currentStep}
                                                className="flex w-full flex-col gap-2 text-left disabled:cursor-default"
                                            >
                                                <div
                                                    className={`h-1.5 w-full rounded-full transition-all ${isCompleted
                                                        ? "bg-emerald-500"
                                                        : isActive
                                                            ? "bg-indigo-500"
                                                            : darkMode
                                                                ? "bg-zinc-800"
                                                                : "bg-zinc-200"
                                                        }`}
                                                />
                                                <span
                                                    className={`text-xs font-medium ${isActive
                                                        ? "text-indigo-500"
                                                        : isCompleted
                                                            ? "text-emerald-500"
                                                            : theme.muted
                                                        }`}
                                                >
                                                    <span className="hidden sm:inline">
                                                        {step.number}.{" "}
                                                    </span>
                                                    {step.label}
                                                </span>
                                            </button>
                                        </li>
                                    );
                                })}
                            </ol>
                        </nav>

                        <form
                            onSubmit={handleSubmit(onSubmit)}
                            className={`rounded-2xl border p-6 sm:p-8 ${theme.card}`}
                        >
                            {/* STEP 1 */}
                            {currentStep === 1 && (
                                <div className="space-y-6">
                                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                        <div>
                                            <h2 className="text-xl font-semibold">
                                                Personal Details & Resume
                                            </h2>
                                            <p className={`mt-1 text-sm ${theme.muted}`}>
                                                Upload your resume or try our AI auto-fill to save time.
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={handleSimulateAiAutoFill}
                                            disabled={isParsingResume}
                                            className="inline-flex items-center justify-center gap-2 rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-4 py-2 text-xs font-semibold text-indigo-400 transition hover:bg-indigo-500/20 disabled:opacity-60"
                                        >
                                            {isParsingResume ? (
                                                <>
                                                    <Loader2 className="h-4 w-4 animate-spin" />
                                                    Parsing Resume...
                                                </>
                                            ) : (
                                                <>
                                                    <Sparkles className="h-4 w-4" />
                                                    Simulate AI Auto-Fill
                                                </>
                                            )}
                                        </button>
                                    </div>

                                    {/* Resume Dropzone */}
                                    <label
                                        className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition hover:border-indigo-500 ${theme.subCard}`}
                                    >
                                        <input
                                            type="file"
                                            accept=".pdf,.doc,.docx"
                                            onChange={handleFileChange}
                                            className="hidden"
                                        />
                                        {formValues.resumeFileName ? (
                                            <div className="flex items-center gap-3 text-emerald-500">
                                                <FileText className="h-6 w-6" />
                                                <div className="text-left">
                                                    <p className="text-sm font-medium">
                                                        {formValues.resumeFileName}
                                                    </p>
                                                    <p className={`text-xs ${theme.muted}`}>
                                                        Click to replace file
                                                    </p>
                                                </div>
                                            </div>
                                        ) : (
                                            <>
                                                <Upload className={`h-6 w-6 ${theme.muted}`} />
                                                <p className="mt-2 text-sm font-medium">
                                                    Drop your resume here or{" "}
                                                    <span className="text-indigo-500">browse</span>
                                                </p>
                                                <p className={`mt-1 text-xs ${theme.muted}`}>
                                                    PDF or DOCX (Max 5 MB)
                                                </p>
                                            </>
                                        )}
                                    </label>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div>
                                            <label className="mb-1.5 block text-xs font-medium">
                                                Full Name *
                                            </label>
                                            <input
                                                type="text"
                                                {...register("fullName")}
                                                placeholder="e.g. Arjun Reddy"
                                                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none transition ${theme.input}`}
                                            />
                                            {errors.fullName && (
                                                <p className="mt-1 text-xs text-rose-500">
                                                    {errors.fullName.message}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-xs font-medium">
                                                Email Address *
                                            </label>
                                            <input
                                                type="email"
                                                {...register("email")}
                                                placeholder="you@domain.com"
                                                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none transition ${theme.input}`}
                                            />
                                            {errors.email && (
                                                <p className="mt-1 text-xs text-rose-500">
                                                    {errors.email.message}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-xs font-medium">
                                                Phone Number *
                                            </label>
                                            <input
                                                type="tel"
                                                {...register("phone")}
                                                placeholder="+91 98765 43210"
                                                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none transition ${theme.input}`}
                                            />
                                            {errors.phone && (
                                                <p className="mt-1 text-xs text-rose-500">
                                                    {errors.phone.message}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-xs font-medium">
                                                Current Location *
                                            </label>
                                            <input
                                                type="text"
                                                {...register("location")}
                                                placeholder="e.g. Hyderabad, Telangana"
                                                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none transition ${theme.input}`}
                                            />
                                            {errors.location && (
                                                <p className="mt-1 text-xs text-rose-500">
                                                    {errors.location.message}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* STEP 2 */}
                            {currentStep === 2 && (
                                <div className="space-y-6">
                                    <div>
                                        <h2 className="text-xl font-semibold">
                                            Experience & Tech Stack
                                        </h2>
                                        <p className={`mt-1 text-sm ${theme.muted}`}>
                                            Share your current background, compensation expectations,
                                            and core skills.
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div>
                                            <label className="mb-1.5 block text-xs font-medium">
                                                Current / Latest Role *
                                            </label>
                                            <input
                                                type="text"
                                                {...register("currentRole")}
                                                placeholder="e.g. Senior Software Engineer"
                                                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none transition ${theme.input}`}
                                            />
                                            {errors.currentRole && (
                                                <p className="mt-1 text-xs text-rose-500">
                                                    {errors.currentRole.message}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-xs font-medium">
                                                Total Experience (Years) *
                                            </label>
                                            <input
                                                type="number"
                                                step="0.5"
                                                min="0"
                                                {...register("yearsOfExperience")}
                                                placeholder="e.g. 4.5"
                                                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none transition ${theme.input}`}
                                            />
                                            {errors.yearsOfExperience && (
                                                <p className="mt-1 text-xs text-rose-500">
                                                    {errors.yearsOfExperience.message}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-xs font-medium">
                                                Expected CTC (in LPA) *
                                            </label>
                                            <input
                                                type="number"
                                                min="0"
                                                {...register("expectedCtcLpa")}
                                                placeholder="e.g. 28"
                                                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none transition ${theme.input}`}
                                            />
                                            {errors.expectedCtcLpa && (
                                                <p className="mt-1 text-xs text-rose-500">
                                                    {errors.expectedCtcLpa.message}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-xs font-medium">
                                                Notice Period
                                            </label>
                                            <select
                                                {...register("noticePeriod")}
                                                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none transition ${theme.input}`}
                                            >
                                                <option value="Immediate">Immediate</option>
                                                <option value="15 Days">15 Days</option>
                                                <option value="30 Days">30 Days</option>
                                                <option value="60 Days">60 Days</option>
                                                <option value="90 Days">90 Days</option>
                                            </select>
                                        </div>
                                    </div>

                                    {/* Tech Stack */}
                                    <div>
                                        <label className="mb-1.5 block text-xs font-medium">
                                            Primary Tech Stack * ({formValues.skills.length} selected)
                                        </label>

                                        {formValues.skills.length > 0 && (
                                            <div className="mb-3 flex flex-wrap gap-2">
                                                {formValues.skills.map((skill) => (
                                                    <span
                                                        key={skill}
                                                        className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-3 py-1 text-xs font-medium text-white"
                                                    >
                                                        {skill}
                                                        <button
                                                            type="button"
                                                            onClick={() => toggleSkill(skill)}
                                                            className="rounded-full hover:bg-indigo-500"
                                                        >
                                                            <X className="h-3.5 w-3.5" />
                                                        </button>
                                                    </span>
                                                ))}
                                            </div>
                                        )}

                                        <div className="flex gap-2">
                                            <div className="relative flex-1">
                                                <Search
                                                    className={`absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 ${theme.muted}`}
                                                />
                                                <input
                                                    type="text"
                                                    value={skillQuery}
                                                    onChange={(e) => setSkillQuery(e.target.value)}
                                                    onKeyDown={(e) => {
                                                        if (e.key === "Enter") {
                                                            e.preventDefault();
                                                            handleAddCustomSkill();
                                                        }
                                                    }}
                                                    placeholder="Search or type a custom skill..."
                                                    className={`w-full rounded-lg border py-2 pl-9 pr-3 text-sm outline-none transition ${theme.input}`}
                                                />
                                            </div>
                                            <button
                                                type="button"
                                                onClick={handleAddCustomSkill}
                                                className={`inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-xs font-medium transition ${theme.border} hover:border-indigo-500`}
                                            >
                                                <Plus className="h-4 w-4" />
                                                Add
                                            </button>
                                        </div>

                                        <div className="mt-3 flex flex-wrap gap-2">
                                            {filteredSkills.slice(0, 10).map((skill) => (
                                                <button
                                                    key={skill}
                                                    type="button"
                                                    onClick={() => toggleSkill(skill)}
                                                    className={`rounded-full border px-3 py-1 text-xs transition ${theme.border} hover:border-indigo-500 hover:text-indigo-500`}
                                                >
                                                    + {skill}
                                                </button>
                                            ))}
                                        </div>

                                        {errors.skills && (
                                            <p className="mt-2 text-xs text-rose-500">
                                                {errors.skills.message}
                                            </p>
                                        )}
                                    </div>

                                    {/* Links */}
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                        <div>
                                            <label className="mb-1.5 block text-xs font-medium">
                                                GitHub URL
                                            </label>
                                            <input
                                                type="url"
                                                {...register("githubUrl")}
                                                placeholder="https://github.com/..."
                                                className={`w-full rounded-lg border px-3 py-2 text-sm outline-none transition ${theme.input}`}
                                            />
                                            {errors.githubUrl && (
                                                <p className="mt-1 text-xs text-rose-500">
                                                    {errors.githubUrl.message}
                                                </p>
                                            )}
                                        </div>
                                        <div>
                                            <label className="mb-1.5 block text-xs font-medium">
                                                LinkedIn URL
                                            </label>
                                            <input
                                                type="url"
                                                {...register("linkedinUrl")}
                                                placeholder="https://linkedin.com/in/..."
                                                className={`w-full rounded-lg border px-3 py-2 text-sm outline-none transition ${theme.input}`}
                                            />
                                            {errors.linkedinUrl && (
                                                <p className="mt-1 text-xs text-rose-500">
                                                    {errors.linkedinUrl.message}
                                                </p>
                                            )}
                                        </div>
                                        <div>
                                            <label className="mb-1.5 block text-xs font-medium">
                                                Portfolio URL
                                            </label>
                                            <input
                                                type="url"
                                                {...register("portfolioUrl")}
                                                placeholder="https://your-site.dev"
                                                className={`w-full rounded-lg border px-3 py-2 text-sm outline-none transition ${theme.input}`}
                                            />
                                            {errors.portfolioUrl && (
                                                <p className="mt-1 text-xs text-rose-500">
                                                    {errors.portfolioUrl.message}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* STEP 3 */}
                            {currentStep === 3 && (
                                <div className="space-y-6">
                                    <div>
                                        <h2 className="text-xl font-semibold">
                                            Work Preferences & Pitch
                                        </h2>
                                        <p className={`mt-1 text-sm ${theme.muted}`}>
                                            Tell us how you work best and what excites you about this
                                            role.
                                        </p>
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-xs font-medium">
                                            Preferred Work Mode
                                        </label>
                                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                            {(
                                                [
                                                    {
                                                        id: "remote",
                                                        label: "Fully Remote",
                                                        desc: "Work from anywhere in India",
                                                        icon: Globe,
                                                    },
                                                    {
                                                        id: "hybrid",
                                                        label: "Hybrid",
                                                        desc: "2 days/week in Bengaluru or Hyd",
                                                        icon: Briefcase,
                                                    },
                                                    {
                                                        id: "onsite",
                                                        label: "On-site",
                                                        desc: "Full-time from our tech hub",
                                                        icon: Building2,
                                                    },
                                                ] as const
                                            ).map((mode) => {
                                                const Icon = mode.icon;
                                                const selected = formValues.workMode === mode.id;
                                                return (
                                                    <button
                                                        key={mode.id}
                                                        type="button"
                                                        onClick={() =>
                                                            setValue("workMode", mode.id, {
                                                                shouldValidate: true,
                                                            })
                                                        }
                                                        className={`flex flex-col items-start rounded-xl border p-4 text-left transition ${selected
                                                            ? "border-indigo-500 bg-indigo-500/10 ring-1 ring-indigo-500"
                                                            : `${theme.subCard} hover:border-indigo-500/50`
                                                            }`}
                                                    >
                                                        <Icon
                                                            className={`h-5 w-5 ${selected ? "text-indigo-500" : theme.muted
                                                                }`}
                                                        />
                                                        <span className="mt-3 text-sm font-semibold">
                                                            {mode.label}
                                                        </span>
                                                        <span className={`mt-0.5 text-xs ${theme.muted}`}>
                                                            {mode.desc}
                                                        </span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    <label className="flex cursor-pointer items-center gap-3">
                                        <input
                                            type="checkbox"
                                            {...register("willingToRelocate")}
                                            className="h-4 w-4 rounded border-zinc-600 text-indigo-600 focus:ring-indigo-500"
                                        />
                                        <span className="text-sm">
                                            Open to relocating to Bengaluru or Hyderabad with
                                            relocation support
                                        </span>
                                    </label>

                                    <div>
                                        <div className="mb-1.5 flex items-center justify-between">
                                            <label className="text-xs font-medium">
                                                Why job? (Short engineering pitch) *
                                            </label>
                                            <span
                                                className={`text-xs ${formValues.coverNote.length > MAX_COVER_NOTE_CHARS
                                                    ? "text-rose-500"
                                                    : theme.muted
                                                    }`}
                                            >
                                                {formValues.coverNote.length} / {MAX_COVER_NOTE_CHARS}
                                            </span>
                                        </div>
                                        <textarea
                                            rows={5}
                                            maxLength={MAX_COVER_NOTE_CHARS}
                                            {...register("coverNote")}
                                            placeholder="Share a system you built, a scaling challenge you solved, or why AI-native engineering interests you..."
                                            className={`w-full resize-none rounded-lg border p-3.5 text-sm outline-none transition ${theme.input}`}
                                        />
                                        {errors.coverNote && (
                                            <p className="mt-1 text-xs text-rose-500">
                                                {errors.coverNote.message}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* STEP 4 */}
                            {currentStep === 4 && (
                                <div className="space-y-6">
                                    <div>
                                        <h2 className="text-xl font-semibold">
                                            Review Your Application
                                        </h2>
                                        <p className={`mt-1 text-sm ${theme.muted}`}>
                                            Double-check your details before sending them to the
                                            hiring team.
                                        </p>
                                    </div>

                                    <div className={`rounded-xl border p-4 ${theme.subCard}`}>
                                        <div className="flex items-center justify-between">
                                            <h3 className="text-xs font-semibold uppercase tracking-wider text-indigo-500">
                                                1. Profile & Resume
                                            </h3>
                                            <button
                                                type="button"
                                                onClick={() => setCurrentStep(1)}
                                                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-500 hover:underline"
                                            >
                                                <Edit2 className="h-3 w-3" /> Edit
                                            </button>
                                        </div>
                                        <div className="mt-3 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                                            <p>
                                                <span className={theme.muted}>Name:</span>{" "}
                                                {formValues.fullName}
                                            </p>
                                            <p>
                                                <span className={theme.muted}>Email:</span>{" "}
                                                {formValues.email}
                                            </p>
                                            <p>
                                                <span className={theme.muted}>Phone:</span>{" "}
                                                {formValues.phone}
                                            </p>
                                            <p>
                                                <span className={theme.muted}>Location:</span>{" "}
                                                {formValues.location}
                                            </p>
                                            <p className="sm:col-span-2">
                                                <span className={theme.muted}>Resume:</span>{" "}
                                                {formValues.resumeFileName ?? "Not attached"}
                                            </p>
                                        </div>
                                    </div>

                                    <div className={`rounded-xl border p-4 ${theme.subCard}`}>
                                        <div className="flex items-center justify-between">
                                            <h3 className="text-xs font-semibold uppercase tracking-wider text-indigo-500">
                                                2. Tech & Experience
                                            </h3>
                                            <button
                                                type="button"
                                                onClick={() => setCurrentStep(2)}
                                                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-500 hover:underline"
                                            >
                                                <Edit2 className="h-3 w-3" /> Edit
                                            </button>
                                        </div>
                                        <div className="mt-3 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                                            <p>
                                                <span className={theme.muted}>Role:</span>{" "}
                                                {formValues.currentRole}
                                            </p>
                                            <p>
                                                <span className={theme.muted}>Experience:</span>{" "}
                                                {formValues.yearsOfExperience} yrs
                                            </p>
                                            <p>
                                                <span className={theme.muted}>Expected CTC:</span> ₹
                                                {formValues.expectedCtcLpa} LPA
                                            </p>
                                            <p>
                                                <span className={theme.muted}>Notice Period:</span>{" "}
                                                {formValues.noticePeriod}
                                            </p>
                                        </div>
                                        <div className="mt-3 flex flex-wrap gap-1.5">
                                            {formValues.skills.map((skill) => (
                                                <span
                                                    key={skill}
                                                    className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-xs font-medium text-indigo-400"
                                                >
                                                    {skill}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    <div className={`rounded-xl border p-4 ${theme.subCard}`}>
                                        <div className="flex items-center justify-between">
                                            <h3 className="text-xs font-semibold uppercase tracking-wider text-indigo-500">
                                                3. Preferences & Pitch
                                            </h3>
                                            <button
                                                type="button"
                                                onClick={() => setCurrentStep(3)}
                                                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-500 hover:underline"
                                            >
                                                <Edit2 className="h-3 w-3" /> Edit
                                            </button>
                                        </div>
                                        <p className="mt-2 text-sm capitalize">
                                            <span className={theme.muted}>Work Mode:</span>{" "}
                                            {formValues.workMode} ·{" "}
                                            {formValues.willingToRelocate
                                                ? "Open to relocate"
                                                : "No relocation"}
                                        </p>
                                        <p className={`mt-2 text-sm leading-relaxed ${theme.muted}`}>
                                            “{formValues.coverNote}”
                                        </p>
                                    </div>

                                    <div>
                                        <label className="flex cursor-pointer items-start gap-3">
                                            <input
                                                type="checkbox"
                                                {...register("consent")}
                                                className="mt-1 h-4 w-4 rounded border-zinc-600 text-indigo-600 focus:ring-indigo-500"
                                            />
                                            <span className={`text-xs leading-relaxed ${theme.muted}`}>
                                                I confirm that the information provided is accurate and
                                                consent to job processing my application data for
                                                recruitment purposes.
                                            </span>
                                        </label>
                                        {errors.consent && (
                                            <p className="mt-1 text-xs text-rose-500">
                                                {errors.consent.message}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Footer Buttons */}
                            <div
                                className={`mt-8 flex items-center justify-between border-t pt-6 ${theme.border}`}
                            >
                                {currentStep > 1 ? (
                                    <button
                                        type="button"
                                        onClick={handleBack}
                                        className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition ${theme.border} hover:border-indigo-500`}
                                    >
                                        <ArrowLeft className="h-4 w-4" />
                                        Back
                                    </button>
                                ) : (
                                    <div
                                        className={`flex items-center gap-1.5 text-xs ${theme.muted}`}
                                    >
                                        <ShieldCheck className="h-4 w-4 text-emerald-500" />
                                        Encrypted & GDPR compliant
                                    </div>
                                )}

                                {currentStep < 4 ? (
                                    <button
                                        type="button"
                                        onClick={handleNext}
                                        className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-500"
                                    >
                                        Continue
                                        <ArrowRight className="h-4 w-4" />
                                    </button>
                                ) : (
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-60"
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <Loader2 className="h-4 w-4 animate-spin" />
                                                Submitting...
                                            </>
                                        ) : (
                                            "Submit Application"
                                        )}
                                    </button>
                                )}
                            </div>
                        </form>
                    </>
                )}
            </main>
        </div>
    );
}
