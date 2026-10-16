import { Link } from "@tanstack/react-router";

export type Campaign = "iceland" | "front";

const items: Array<{ id: Campaign; to: "/" | "/iceland"; label: string }> = [
  { id: "iceland", to: "/iceland", label: "Ісландія" },
  { id: "front", to: "/", label: "ФРН" },
];

export function CampaignNav({ current }: { current: Campaign }) {
  return (
    <nav className="campaigns" aria-label="Кампанії">
      {items.map((item) => (
        <Link
          key={item.id}
          to={item.to}
          className={item.id === current ? "is-on" : undefined}
          aria-current={item.id === current ? "page" : undefined}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
