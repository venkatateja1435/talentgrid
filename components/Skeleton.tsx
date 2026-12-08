import React from "react";

interface SkeletonProps {
    className?: string;
    variant?: "wave" | "pulse";
    darkMode?: boolean;
}

export function Skeleton({
    className = "",
    variant = "wave",
    darkMode = true,
}: SkeletonProps) {
    const baseColor = darkMode ? "bg-zinc-800" : "bg-zinc-200";
    const animation = variant === "wave" ? "skeleton-wave" : "animate-pulse";

    return (
        <div
            aria-hidden="true"
            className={`rounded-md ${baseColor} ${animation} ${className}`}
        />
    );
}
