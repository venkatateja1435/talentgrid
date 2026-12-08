import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { AUTH_COOKIE_NAME, signSessionToken } from "@/lib/auth";

const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
});

const DEMO_ADMIN = {
    name: "Priya Sharma (HR Lead)",
    email: "hr@talentgrid.io",
    role: "HR_ADMIN" as const,
    passwordHash: bcrypt.hashSync("password123", 10),
};

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const parsed = loginSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json(
                { success: false, message: "Invalid email or password format." },
                { status: 400 }
            );
        }

        const { email, password } = parsed.data;

        // 1. Check user & compare hashed password
        const isEmailMatch =
            email.toLowerCase() === DEMO_ADMIN.email.toLowerCase();
        const isPasswordValid =
            isEmailMatch && (await bcrypt.compare(password, DEMO_ADMIN.passwordHash));

        if (!isPasswordValid) {
            return NextResponse.json(
                { success: false, message: "Invalid credentials." },
                { status: 401 }
            );
        }

        // 2. Sign JWT
        const token = await signSessionToken({
            email: DEMO_ADMIN.email,
            role: DEMO_ADMIN.role,
            name: DEMO_ADMIN.name,
        });

        // 3. Set HttpOnly Cookie
        const response = NextResponse.json(
            {
                success: true,
                user: { name: DEMO_ADMIN.name, email: DEMO_ADMIN.email },
            },
            { status: 200 }
        );

        response.cookies.set(AUTH_COOKIE_NAME, token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            maxAge: 60 * 60 * 24, // 24 hours
        });

        return response;
    } catch (error) {
        console.error("Login error:", error);
        return NextResponse.json(
            { success: false, message: "Internal server error" },
            { status: 500 }
        );
    }
}
