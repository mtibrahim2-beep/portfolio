import { Contact } from "@/components/Contact";
import { Education } from "@/components/Education";
import { Experience } from "@/components/Experience";
import { Expertise } from "@/components/Expertise";
import { Hero } from "@/components/Hero";
import { Leadership } from "@/components/Leadership";
import { Philosophy } from "@/components/Philosophy";
import { SelectedWork } from "@/components/SelectedWork";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { Snapshot } from "@/components/Snapshot";
import { Toolkit } from "@/components/Toolkit";
import { contact } from "@/content/contact";
import { employer, roles } from "@/content/experience";
import { profile } from "@/content/profile";
import { skills } from "@/content/skills";
import { siteDescription, siteUrl } from "@/lib/site";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  url: siteUrl,
  description: siteDescription,
  jobTitle: roles[0].title,
  worksFor: { "@type": "Organization", name: employer },
  address: { "@type": "PostalAddress", addressLocality: "Dhaka", addressCountry: "BD" },
  email: `mailto:${contact.email}`,
  sameAs: [contact.linkedin],
  alumniOf: { "@type": "CollegeOrUniversity", name: "Bangladesh University of Professionals" },
  knowsAbout: skills.map((s) => s.name),
};

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <Hero />
        <Snapshot />
        <SelectedWork />
        <Experience />
        <Expertise />
        <Toolkit />
        <Education />
        <Leadership />
        <Philosophy />
        <Contact />
      </main>
      <SiteFooter />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
