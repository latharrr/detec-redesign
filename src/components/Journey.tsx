import { JOURNEY } from "@/lib/store";

export const Journey = () => (
  <ol className="journey">
    {JOURNEY.map(([title, text]) => (
      <li key={title}>
        <strong>{title}</strong>
        <span>{text}</span>
      </li>
    ))}
  </ol>
);
