import { z } from "zod";

export const applicationSchema = z.object({
    // Step 1: Profile & Resume
    fullName: z.string().min(2, "Full name must be at least 2 characters."),
    email: z.string().email("Enter a valid email address."),
    phone: z
        .string()
        .min(10, "Enter a valid phone number.")
        .regex(/^[+\d\s-]+$/, "Phone number contains invalid characters."),
    location: z.string().min(2, "Current city is required."),
    resumeFileName: z.string().nullable(),

    // Step 2: Experience & Tech Stack
    currentRole: z.string().min(2, "Current role is required."),
    yearsOfExperience: z
        .string()
        .min(1, "Experience is required.")
        .refine((val) => !isNaN(Number(val)) && Number(val) >= 0, {
            message: "Enter a valid number of years.",
        }),
    expectedCtcLpa: z
        .string()
        .min(1, "Expected CTC is required.")
        .refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
            message: "Enter a valid CTC in LPA.",
        }),
    noticePeriod: z.enum([
        "Immediate",
        "15 Days",
        "30 Days",
        "60 Days",
        "90 Days",
    ]),
    githubUrl: z
        .string()
        .url("Enter a valid URL (include https://)")
        .or(z.literal("")),
    linkedinUrl: z
        .string()
        .url("Enter a valid URL (include https://)")
        .or(z.literal("")),
    portfolioUrl: z
        .string()
        .url("Enter a valid URL (include https://)")
        .or(z.literal("")),
    skills: z.array(z.string()).min(1, "Select at least one skill."),

    // Step 3: Preferences & Pitch
    workMode: z.enum(["remote", "hybrid", "onsite"]),
    willingToRelocate: z.boolean(),
    coverNote: z
        .string()
        .min(20, "Please write at least 20 characters about your interest.")
        .max(500, "Cover note cannot exceed 500 characters."),

    // Step 4: Consent
    consent: z.boolean().refine((val) => val === true, {
        message: "Please confirm the declaration before submitting.",
    }),
});

// Automatic TypeScript type from Zod schema
export type ApplicationFormValues = z.infer<typeof applicationSchema>;

// Per-step fields to validate when clicking "Continue"
export const STEP_FIELDS: Record<number, (keyof ApplicationFormValues)[]> = {
    1: ["fullName", "email", "phone", "location"],
    2: [
        "currentRole",
        "yearsOfExperience",
        "expectedCtcLpa",
        "noticePeriod",
        "githubUrl",
        "linkedinUrl",
        "portfolioUrl",
        "skills",
    ],
    3: ["workMode", "willingToRelocate", "coverNote"],
    4: ["consent"],
};
