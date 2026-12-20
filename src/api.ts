export type Candidate = { id: string; name: string };
export type Steam = {
  identity: Candidate & { avatar: string; visible: boolean; rust: boolean };
  progress?: {
    minutes: number | null;
    recentMinutes: number | null;
    unlocked: string[];
    total: number;
  };
  counters: Record<string, number>;
  bans: { vac: number | null; games: number | null };
  observedAt: string;
};
export type Notice = {
  id: number;
  playerId: string;
  playerName: string;
  online: boolean;
  observedAt: string;
  seen: boolean;
};
export type Watch = {
  playerId: string;
  playerName: string;
  online: boolean | null;
  checkedAt: string | null;
};
export type Account = { id: string | null; csrf: string | null };
export function api<T>(path: string): Promise<T>;
export function api(
  path: string,
  method: "POST" | "PUT" | "DELETE",
  csrf?: string | null,
): Promise<void>;
export async function api(
  path: string,
  method = "GET",
  csrf?: string | null,
): Promise<unknown> {
  const response = await fetch("/api/v1/" + path, {
    method,
    headers: csrf ? { "X-CSRF-Token": csrf } : {},
  });
  if (!response.ok) {
    if ([401, 403].includes(response.status))
      throw Error("Сессия истекла. Войди через Steam ещё раз.");
    if (response.status === 409)
      throw Error("Можно отслеживать до 30 игроков.");
    if (response.status === 422)
      throw Error(
        "Steam не подтвердил доступность Rust. Проверь настройки приватности.",
      );
    throw Error(
      "Не удалось получить данные. Проверь запрос или попробуй позже.",
    );
  }
  return method === "GET" ? response.json() : undefined;
}
export const date = (iso: string) =>
  new Date(iso).toLocaleString("ru-RU", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
export const number = (n?: number | null) =>
  n == null ? "—" : n.toLocaleString("ru-RU", { maximumFractionDigits: 2 });
export const login = "/api/v1/auth/login";
export const privacy =
  "Для статистики и уведомлений нужны открытый профиль Steam и доступная игровая информация. Steam показывает запуск Rust, включая главное меню. Подключение к серверу не проверяется.";
