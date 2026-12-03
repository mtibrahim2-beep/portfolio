import { profile } from "@/content/profile";
import { socialImage, socialImageSize } from "@/lib/social-image";

export const alt = `${profile.name}, ${profile.title}`;
export const size = socialImageSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  return socialImage({ title: profile.name, line: profile.title, note: profile.tagline });
}
