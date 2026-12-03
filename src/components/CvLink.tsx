import { Download } from "lucide-react";
import { contact } from "@/content/contact";

type Props = { className?: string; onClick?: () => void };

export function CvLink({ className = "btn btn-secondary", onClick }: Props) {
  return (
    <a href={contact.cvPath} download={contact.cvFileName} className={className} onClick={onClick}>
      <Download size={16} aria-hidden="true" />
      Download CV
    </a>
  );
}
