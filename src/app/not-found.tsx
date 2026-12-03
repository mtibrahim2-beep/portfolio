import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = { title: "Page not found | Mohammad Tauhid Ibrahim" };

export default function NotFound() {
  return (
    <>
      <SiteHeader current="" />
      <main id="main" className="wrap min-h-[60vh] py-section">
        <h1 className="text-section font-bold tracking-[-0.03em]">Page not found</h1>
        <p className="mt-4 max-w-[52ch]">This address doesn&apos;t match anything on the site. The case studies are a good place to start.</p>
        <Link href="/#work" className="btn btn-primary mt-8">
          See selected work
        </Link>
      </main>
      <SiteFooter />
    </>
  );
}
