import { philosophy } from "@/content/profile";

export function Philosophy() {
  return (
    <section id="philosophy" aria-labelledby="philosophy-title" className="flip-panel on-navy">
      <div className="wrap py-[clamp(4.5rem,10vw,9rem)]">
        <div className="text-mist">
          <h2 id="philosophy-title" className="text-lg font-semibold">
            Professional philosophy
          </h2>
        </div>
        <span aria-hidden="true" className="double-rule reveal-rule mt-6 w-24 text-gold sm:w-32" />
        <p className="reveal-ink mt-10 max-w-[24ch] font-display text-[clamp(2rem,1rem+4.2vw,5rem)] font-bold leading-[1.05] tracking-[-0.03em] [text-wrap:balance]">
          {philosophy.statement}
        </p>
        <p className="mt-12 max-w-[58ch] text-lg text-mist">{philosophy.support}</p>
      </div>
    </section>
  );
}
