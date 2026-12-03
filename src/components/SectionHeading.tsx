type Props = { id: string; title: string; note?: string };

export function SectionHeading({ id, title, note }: Props) {
  return (
    <header className="max-w-2xl">
      <h2 id={id} className="text-section font-bold tracking-[-0.03em]">
        {title}
      </h2>
      {note ? <p className="mt-4 max-w-[60ch] text-slate-text">{note}</p> : null}
    </header>
  );
}
