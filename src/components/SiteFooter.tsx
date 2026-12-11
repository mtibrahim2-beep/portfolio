import { contact, cvs } from "@/content/contact";
import { profile } from "@/content/profile";

export function SiteFooter() {
  const link = "inline-flex min-h-11 items-center text-mist transition-colors hover:text-white";
  return (
    <footer className="on-navy text-small max-lg:border-b max-lg:border-navy-line">
      <div className="wrap footer items-center gap-y-3 py-8 text-small sm:footer-horizontal sm:justify-between">
        <aside>
          <p className="font-display font-bold">{profile.name}</p>
          <p className="text-mist">{profile.title}</p>
        </aside>
        <ul className="flex flex-wrap gap-x-6 sm:justify-self-end">
          <li>
            <a href={`mailto:${contact.email}`} className={link}>
              Email
            </a>
          </li>
          <li>
            <a href={contact.linkedin} target="_blank" rel="noopener noreferrer" className={link}>
              LinkedIn<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
          {cvs.map((cv) => (
            <li key={cv.path}>
              <a href={cv.path} download={cv.path.slice(1)} className={link}>
                {cv.label}
              </a>
            </li>
          ))}
          <li>
            <a href="#main" className={link}>
              Back to top
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
