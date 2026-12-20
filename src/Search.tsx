import { Search as Lens, ArrowRight } from "lucide-react";
import { Landscape } from "./Landscape";

export function Search({
  search,
  busy,
}: {
  search: (query: string) => void;
  busy: boolean;
}) {
  return (
    <section className="hero">
      <Landscape />
      <div className="intro">
        <small>01 / РАЗВЕДКА</small>
        <h1>Найти игрока</h1>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            search(String(new FormData(e.currentTarget).get("query")).trim());
          }}
        >
          <Lens size={20} />
          <input
            aria-label="SteamID или ник"
            name="query"
            placeholder="SteamID64 или ник игрока"
            required
            maxLength={64}
          />
          <button disabled={busy} aria-label="Найти">
            {busy ? "…" : <ArrowRight />}
          </button>
        </form>
        <p>
          Вставь ссылку Steam или ID. По нику ищем среди известных профилей.
        </p>
      </div>
    </section>
  );
}
