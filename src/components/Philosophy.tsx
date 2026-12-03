import { philosophy } from "@/content/profile";

export function Philosophy() {
  return (
    <section id="philosophy" aria-labelledby="philosophy-title" className="on-navy">
      <div className="wrap py-section">
        <div className="text-mist">
          <h2 id="philosophy-title" className="text-lg font-semibold">
            Professional philosophy
          </h2>
        </div>
        <p className="mt-8 max-w-[30ch] font-display text-[clamp(1.75rem,1.1rem+2.9vw,3.5rem)] font-semibold leading-[1.16] tracking-[-0.02em]">
          {philosophy.statement}
        </p>
        <p className="mt-10 max-w-[58ch] text-mist">{philosophy.support}</p>
      </div>
    </section>
  );
}
