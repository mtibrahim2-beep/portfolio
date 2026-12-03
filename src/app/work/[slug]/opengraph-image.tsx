import { notFound } from "next/navigation";
import { rolesById } from "@/content/experience";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { socialImage, socialImageSize } from "@/lib/social-image";

export const alt = `A case study by ${profile.name}`;
export const size = socialImageSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.id }));
}

export default async function OpengraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = projects.find((p) => p.id === slug);
  if (!project) notFound();
  return socialImage({
    title: project.title,
    line: profile.name,
    note: rolesById(project.roles).map((r) => r.title).join(", then "),
  });
}
