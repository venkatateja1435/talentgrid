export type WorkMode = "remote" | "hybrid" | "onsite";

export type NoticePeriod =
    | "Immediate"
    | "15 Days"
    | "30 Days"
    | "60 Days"
    | "90 Days";

export interface ApplicationData {
    // Step 1: Personal & Resume
    fullName: string;
    email: string;
    phone: string;
    location: string;
    resumeFileName: string | null;

    // Step 2: Experience & Tech Stack
    currentRole: string;
    yearsOfExperience: string;
    expectedCtcLpa: string;
    noticePeriod: NoticePeriod;
    githubUrl: string;
    linkedinUrl: string;
    portfolioUrl: string;
    skills: string[];

    // Step 3: Preferences & Pitch
    workMode: WorkMode;
    willingToRelocate: boolean;
    coverNote: string;

    // Step 4: Consent
    consent: boolean;
}

export interface PipelineStage {
    id: string;
    title: string;
    subtitle: string;
    status: "completed" | "active" | "upcoming";
}
