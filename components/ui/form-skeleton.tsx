"use client";

import React from "react";
import { Skeleton } from "../Skeleton";

interface FormSkeletonProps {
    darkMode?: boolean;
    fields?: number;
    columns?: 1 | 2;
    showHeader?: boolean;
    showStepper?: boolean;
    showDropzone?: boolean;
    showTextarea?: boolean;
}

export function FormSkeleton({
    darkMode = true,
    fields = 4,
    columns = 2,
    showHeader = false,
    showStepper = false,
    showDropzone = false,
    showTextarea = false,
}: FormSkeletonProps) {
    const bgPage = darkMode ? "bg-zinc-950" : "bg-zinc-50";
    const bgCard = darkMode ? "bg-zinc-900/80 border-zinc-800" : "bg-white border-zinc-200 shadow-sm";
    const border = darkMode ? "border-zinc-800" : "border-zinc-200";
    const skColor = darkMode ? "bg-zinc-800" : "bg-zinc-200";

    return (
        <div className={`min-h-screen ${bgPage}`}>
            {showHeader && (
                <header className={`border-b ${border}`}>
                    <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4 sm:px-6">
                        <div className="flex items-center gap-3">
                            <Skeleton className={`h-9 w-9 rounded-lg ${skColor}`} />
                            <div className="space-y-2">
                                <Skeleton className={`h-4 w-28 ${skColor}`} />
                                <Skeleton className={`h-3 w-52 ${skColor}`} />
                            </div>
                        </div>
                        <Skeleton className={`h-8 w-16 rounded-lg ${skColor}`} />
                    </div>
                </header>
            )}

            <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
                {showStepper && (
                    <div className="mb-8 grid grid-cols-4 gap-2 sm:gap-4">
                        {[1, 2, 3, 4].map((step) => (
                            <div key={step} className="space-y-2">
                                <Skeleton className={`h-1.5 w-full rounded-full ${skColor}`} />
                                <Skeleton className={`h-3 w-20 ${skColor}`} />
                            </div>
                        ))}
                    </div>
                )}

                <div className={`rounded-2xl border p-6 sm:p-8 ${bgCard}`}>
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div className="space-y-2">
                            <Skeleton className={`h-6 w-52 ${skColor}`} />
                            <Skeleton className={`h-4 w-72 ${skColor}`} />
                        </div>
                        {showDropzone && (
                            <Skeleton className={`h-9 w-44 rounded-lg ${skColor}`} />
                        )}
                    </div>

                    {showDropzone && (
                        <div
                            className={`mt-6 flex h-32 flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed ${border}`}
                        >
                            <Skeleton className={`h-7 w-7 rounded-full ${skColor}`} />
                            <Skeleton className={`h-3.5 w-48 ${skColor}`} />
                            <Skeleton className={`h-3 w-28 ${skColor}`} />
                        </div>
                    )}

                    <div
                        className={`mt-6 grid gap-4 ${columns === 2 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"
                            }`}
                    >
                        {Array.from({ length: fields }).map((_, index) => (
                            <div key={index} className="space-y-2">
                                <Skeleton className={`h-3.5 w-24 ${skColor}`} />
                                <Skeleton className={`h-10 w-full rounded-lg ${skColor}`} />
                            </div>
                        ))}
                    </div>

                    {showTextarea && (
                        <div className="mt-4 space-y-2">
                            <Skeleton className={`h-3.5 w-32 ${skColor}`} />
                            <Skeleton className={`h-24 w-full rounded-lg ${skColor}`} />
                        </div>
                    )}

                    <div
                        className={`mt-8 flex items-center justify-between border-t pt-6 ${border}`}
                    >
                        <Skeleton className={`h-4 w-40 ${skColor}`} />
                        <Skeleton className={`h-10 w-28 rounded-lg ${skColor}`} />
                    </div>
                </div>
            </main>
        </div>
    );
}
