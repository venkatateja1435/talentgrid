import { NextResponse } from "next/server";
import { applicationSchema } from "@/lib/schemas/application";
import { prisma } from "@/lib/prisma";
import { SITE_CONFIG } from "@/lib/config";

export async function POST(request: Request) {
    try {
        const body = await request.json();

        // 1. Server-side Zod Validation
        const parsed = applicationSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Validation failed",
                    errors: parsed.error.flatten().fieldErrors,
                },
                { status: 400 }
            );
        }

        // 2. Generate unique TalentGrid Application ID (e.g., TG-2026-482910)
        const randomNum = Math.floor(100000 + Math.random() * 900000);
        const applicationId = `${SITE_CONFIG.shortCode}-2026-${randomNum}`;

        // 3. Save to PostgreSQL
        const created = await prisma.application.create({
            data: {
                id: applicationId,
                ...parsed.data,
                status: "SCREENING",
            },
        });

        return NextResponse.json(
            {
                success: true,
                applicationId: created.id,
                message: "Application submitted successfully",
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("API /api/apply POST error:", error);
        return NextResponse.json(
            { success: false, message: "Internal server error" },
            { status: 500 }
        );
    }
}

export async function GET() {
    try {
        const applications = await prisma.application.findMany({
            orderBy: { createdAt: "desc" },
        });

        return NextResponse.json({
            success: true,
            count: applications.length,
            data: applications,
        });
    } catch (error) {
        console.error("API /api/apply GET error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to fetch applications" },
            { status: 500 }
        );
    }
}
