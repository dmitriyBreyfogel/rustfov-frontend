import { number, type Steam } from "./api";

const groups = [
  ["Бой", "kill_player", "Убийства игроков"],
  ["Охота", "kill_bear", "Медведи"],
  ["Добыча", "ORE_HIT", "Удары по руде"],
  ["Стройка", "placed_blocks", "Блоки"],
  ["Монтаж", "wires_connected", "Провода"],
  ["Разведка", "MAP_OPENED", "Карта"],
];
const resourceLabels: Record<string, string> = {
  harvested_wood: "Древесина",
  harvested_stones: "Камень",
  "acquired_metal.ore": "Получено металлической руды",
  "harvest.sulfur_ore": "Серная руда",
  acquired_scrap: "Скрап",
  harvested_cloth: "Ткань",
  harvested_leather: "Кожа",
  acquired_lowgradefuel: "Топливо",
  placed_blocks: "Установлено блоков",
  upgraded_blocks: "Улучшено блоков",
  wires_connected: "Подключено проводов",
  pipes_connected: "Подключено труб",
  hoses_connected: "Подключено шлангов",
  kill_scientist: "Убито учёных",
  headshot: "Попадания в голову по всем целям",
  rocket_fired: "Выпущено ракет",
  grenades_thrown: "Брошено гранат",
  death_suicide: "Самоубийства",
  death_fall: "Смерти от падения",
  destroyed_barrels: "Разбито бочек",
  blueprint_studied: "Изучено чертежей",
};
function Radar({ data }: { data: Record<string, number> }) {
  const point = (i: number, r: number) => [
    180 + Math.sin((i * Math.PI) / 3) * r,
    146 - Math.cos((i * Math.PI) / 3) * r,
  ];
  const values = groups.map(([, key]) => data[key]);
  if (values.some((v) => v == null || v < 0)) return null;
  const max = Math.max(1, ...values);
  const shape = (r: number) =>
    groups.map((_, i) => point(i, r).join(",")).join(" ");
  return (
    <article>
      <h3>Профиль действий</h3>
      <svg
        className="radar"
        viewBox="0 0 360 295"
        role="img"
        aria-label="Сравнение шести счётчиков Rust"
      >
        {[25, 50, 75, 100].map((r) => (
          <polygon key={r} points={shape(r)} stroke="#394852" fill="none" />
        ))}
        {groups.map(([label], i) => {
          const [x, y] = point(i, 141);
          const [x2, y2] = point(i, 100);
          return (
            <g key={label}>
              <path d={`M180 146L${x2} ${y2}`} stroke="#394852" />
              <text
                x={x}
                y={y + 4}
                textAnchor="middle"
                fill="#dbe4e6"
                fontSize="13"
              >
                {label}
              </text>
            </g>
          );
        })}
        <polygon
          points={values
            .map((v, i) =>
              point(i, (100 * Math.log1p(v)) / Math.log1p(max)).join(","),
            )
            .join(" ")}
          fill="#ff875338"
          stroke="#ff8753"
          strokeWidth="2"
        />
      </svg>
      <details>
        <summary>Как читать график</summary>
        <p>
          Число действий на логарифмической шкале до максимума игрока. График
          отражает частоту разных действий, а не рейтинг навыка.
        </p>
        {groups.map(([, key, label]) => (
          <div className="line" key={key}>
            {label}
            <b>{number(data[key])}</b>
          </div>
        ))}
      </details>
    </article>
  );
}
export function Analytics({ profile }: { profile: Steam }) {
  const c = profile.counters;
  if (!Object.keys(c).length)
    return (
      <article>
        Steam не вернул игровые счётчики. Они могут быть скрыты или временно
        недоступны.
      </article>
    );
  const kd =
    c.deaths > 0 && c.kill_player != null ? c.kill_player / c.deaths : null;
  const ammo = [
    ["bullet", "Пули"],
    ["arrow", "Стрелы"],
    ["shotgun", "Дробь"],
  ]
    .filter(([key]) => c[key + "_fired"] != null)
    .sort(([a], [b]) => c[b + "_fired"] - c[a + "_fired"]);
  return (
    <>
      <div className="metrics">
        {[
          ["Убийства", c.kill_player],
          ["Смерти", c.deaths],
          ["K/D", kd],
          ["Хедшоты", c.headshot],
        ].map(([label, v]) => (
          <article key={label}>
            <small>{label}</small>
            <strong>{number(v as number)}</strong>
          </article>
        ))}
      </div>
      <div className="columns">
        <Radar data={c} />
        <article>
          <h3>Стрельба</h3>
          {ammo.map(([key, label]) => {
            const hits = c[key + "_hit_player"],
              fired = c[key + "_fired"];
            return (
              <div key={key} className="ammo">
                <div className="line">
                  {label}
                  <b>{number(fired)} выпущено</b>
                </div>
                <progress
                  value={fired}
                  max={Math.max(1, c[ammo[0][0] + "_fired"])}
                />
                <p>
                  По игрокам — {number(hits)}{" "}
                  {hits != null &&
                    fired > 0 &&
                    " · " + number((hits * 100) / fired) + " %"}
                </p>
              </div>
            );
          })}
          <p>
            Хедшоты учитывают разные цели. Steam не раскрывает модель оружия и
            зоны попаданий по игрокам.
          </p>
        </article>
      </div>
      <article>
        <h3>Ресурсы и действия</h3>
        <div className="pairs">
          {Object.entries(resourceLabels)
            .filter(([k]) => c[k] != null)
            .map(([k, label]) => (
              <div className="line" key={k}>
                {label}
                <b>{number(c[k])}</b>
              </div>
            ))}
        </div>
        <details>
          <summary>Все показатели Steam · {Object.keys(c).length}</summary>
          <div className="pairs">
            {Object.entries(c).map(([k, v]) => (
              <div className="line" key={k}>
                {k}
                <b>{number(v)}</b>
              </div>
            ))}
          </div>
        </details>
      </article>
    </>
  );
}
