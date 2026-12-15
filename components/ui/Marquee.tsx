type Props = { items: string[]; label?: string };

export function Marquee({ items, label = "Studio principles" }: Props) {
  const line = items.join("   /   ") + "   /   ";
  return (
    <div className="ui-marquee" role="group" aria-label={label}>
      <div aria-hidden="true">{line}{line}</div>
    </div>
  );
}
