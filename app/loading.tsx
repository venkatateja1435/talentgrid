import { FormSkeleton } from "@/components/ui/form-skeleton";

export default function Loading() {
    return (
        <FormSkeleton
            darkMode={true}
            fields={4}
            columns={2}
            showHeader
            showStepper
            showDropzone
        />
    );
}
