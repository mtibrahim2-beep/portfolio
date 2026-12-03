type Props = { id: string; title: string; note?: string; /** Supporting sections get a quieter heading. */ minor?: boolean };

export function SectionHeading({ id, title, note, minor }: Props) {
  return (
    <header className="max-w-2xl">
      <h2 id={id} className={`font-bold tracking-[-0.02em] ${minor ? "text-[1.625rem] leading-tight" : "text-section"}`}>
        {title}
      </h2>
      {note ? <p className={`max-w-[60ch] text-slate-text ${minor ? "mt-2" : "mt-4"}`}>{note}</p> : null}
    </header>
  );
}
