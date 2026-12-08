import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { AUTH_COOKIE_NAME, verifySessionToken } from "@/lib/auth";

const statusUpdateSchema = z.object({
    status: z.enum(["RECEIVED", "SCREENING", "INTERVIEW", "OFFER", "REJECTED"]),
});

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        // 1. Verify HR Admin session
        const cookieStore = await cookies();
        const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
        const session = token ? await verifySessionToken(token) : null;

        if (!session) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        // 2. Validate payload
        const { id } = await params;
        const body = await request.json();
        const parsed = statusUpdateSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json(
                { success: false, message: "Invalid status value." },
                { status: 400 }
            );
        }

        // 3. Update in PostgreSQL
        const updated = await prisma.application.update({
            where: { id },
            data: { status: parsed.data.status },
        });

        return NextResponse.json({
            success: true,
            data: updated,
        });
    } catch (error) {
        console.error("PATCH /api/apply/[id] error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to update application status." },
            { status: 500 }
        );
    }
}
