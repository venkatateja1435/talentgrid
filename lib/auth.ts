import { SignJWT, jwtVerify } from "jose";
import { SITE_CONFIG } from "./config";

export const AUTH_COOKIE_NAME = SITE_CONFIG.cookieName;

const getSecretKey = () => {
    const secret =
        process.env.JWT_SECRET || "fallback-dev-secret-change-in-production";
    return new TextEncoder().encode(secret);
};

export interface SessionPayload {
    email: string;
    role: "HR_ADMIN";
    name: string;
}

export async function signSessionToken(payload: SessionPayload) {
    return await new SignJWT({ ...payload })
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime("24h")
        .sign(getSecretKey());
}

export async function verifySessionToken(
    token: string
): Promise<SessionPayload | null> {
    try {
        const { payload } = await jwtVerify(token, getSecretKey());
        return payload as unknown as SessionPayload;
    } catch {
        return null;
    }
}
