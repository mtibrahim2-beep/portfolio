import type { Project } from "@/content/projects";

/** Finished work is marked solid; anything still moving, or only piloted, is outlined in gold. */
export function StatusTag({ status }: { status: Project["status"] }) {
  const done = status === "Delivered" || status === "In monthly use";
  return (
    <span
      className={`inline-flex rounded-sm border px-2 py-0.5 text-caption font-medium text-ink ${
        done ? "border-transparent bg-mint" : "border-gold bg-surface"
      }`}
    >
      {status}
    </span>
  );
}
