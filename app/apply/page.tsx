import type { Metadata } from "next";
import ApplicationForm from "@/components/ApplicationForm";

export const metadata: Metadata = {
  title: "TalentGrid",
  description:
    "Modern multi-step IT job application portal with AI resume auto-fill and live hiring pipeline tracking.",
};

export default function HomePage() {
  return <ApplicationForm />;
}
