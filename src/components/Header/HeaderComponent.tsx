import { header } from "@/variables/data";

export function HeaderComponent() {
  return (
    <header data-spec="header">
      <div className="wrap">{header.logo}</div>
    </header>
  );
}
