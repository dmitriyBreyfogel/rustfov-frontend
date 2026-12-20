import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Bell,
  ScanEye,
  Eye,
  LogOut,
  ArrowUpRight,
  ChartNoAxesCombined,
  Search as Lens,
} from "lucide-react";
import "@fontsource-variable/manrope";
import "@fontsource-variable/oswald";
import "./style.css";
import {
  api,
  date,
  login,
  number,
  privacy,
  type Steam,
  type Candidate,
  type Watch,
  type Notice,
  type Account,
} from "./api";
import { Search } from "./Search";
import { Analytics } from "./Analytics";

const hours = (minutes?: number | null) =>
  minutes == null ? "—" : number(Math.round(minutes / 6) / 10) + " ч";
function PlayerStatus({ online }: { online: boolean }) {
  return (
    <span
      className={online ? "player-status online" : "player-status"}
      title={
        online
          ? "Steam показывает запущенный Rust"
          : "Steam не показывает Rust или профиль закрыт"
      }
    >
      {online ? "Онлайн" : "Оффлайн"}
    </span>
  );
}

function App() {
  const [account, setAccount] = useState<Account>({ id: null, csrf: null });
  const [profile, setProfile] = useState<Steam>();
  const [matches, setMatches] = useState<Candidate[]>();
  const [watches, setWatches] = useState<Watch[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [tab, setTab] = useState("search");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [authError, setAuthError] = useState(false);
  const unread = notices.filter((n) => !n.seen).length;
  const watched = watches.some((w) => w.playerId === profile?.identity.id);
  async function refresh() {
    const [list, inbox] = await Promise.all([
      api<Watch[]>("watches"),
      api<Notice[]>("notifications"),
    ]);
    setWatches(list);
    setNotices(inbox);
  }
  useEffect(() => {
    api<Account>("auth/me")
      .then(setAccount)
      .catch(() => setAuthError(true));
    const id = new URLSearchParams(location.search).get("id");
    if (id && /^7656119\d{10}$/.test(id)) void search(id);
  }, []);
  useEffect(() => {
    if (!account.id) return;
    const sync = () => refresh().catch((e) => setError(e.message));
    void sync();
    const timer = setInterval(sync, 30000);
    return () => clearInterval(timer);
  }, [account.id]);
  async function perform(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось выполнить запрос");
    } finally {
      setBusy(false);
    }
  }
  async function search(raw: string) {
    const query = raw
      .replace(/^(?:https?:\/\/)?steamcommunity\.com\/(?:profiles|id)\//i, "")
      .replace(/\/$/, "");
    if (!query) return;
    await perform(async () => {
      setTab("search");
      setMatches(undefined);
      setProfile(undefined);
      history.replaceState(null, "", "/");
      if (/^7656119\d{10}$/.test(query)) {
        setProfile(await api<Steam>("steam/" + query));
        history.replaceState(null, "", "/?id=" + query);
      } else
        setMatches(
          await api<Candidate[]>("steam?name=" + encodeURIComponent(query)),
        );
    });
  }
  function changeWatch(id: string, remove: boolean) {
    void perform(async () => {
      await api("watches/" + id, remove ? "DELETE" : "PUT", account.csrf);
      await refresh();
    });
  }
  function navigate(view: string) {
    setTab(view);
    setError("");
  }
  const identity = profile?.identity;
  return (
    <>
      <header>
        <nav>
          <a href="/" className="brand">
            <ScanEye />
            RUST<span>FOV</span>
          </a>
          <button
            aria-pressed={tab === "search"}
            onClick={() => navigate("search")}
          >
            <Lens />
            Поиск
          </button>
          <button
            aria-pressed={tab === "watch"}
            onClick={() => navigate("watch")}
          >
            <Eye />
            Мониторинг
          </button>
          <div className="actions">
            {account.id ? (
              <>
                <button
                  aria-label="Уведомления"
                  onClick={() => navigate("inbox")}
                >
                  <Bell />
                  {unread || ""}
                </button>
                <button onClick={() => search(account.id!)}>Мой профиль</button>
                <button
                  aria-label="Выйти"
                  onClick={() =>
                    perform(async () => {
                      await api("auth/logout", "POST", account.csrf);
                      location.assign("/");
                    })
                  }
                >
                  <LogOut />
                </button>
              </>
            ) : authError ? (
              <span>Вход недоступен</span>
            ) : (
              <a className="login" href={login}>
                Войти через Steam <ArrowUpRight />
              </a>
            )}
          </div>
        </nav>
      </header>
      <main>
        {tab === "search" && <Search search={search} busy={busy} />}
        {error && <article role="alert">{error}</article>}
        {tab === "search" && matches && (
          <article>
            <h3>Совпадения · {matches.length}</h3>
            {!matches.length && (
              <p>Профиль не найден. Попробуй ссылку Steam или SteamID64.</p>
            )}
            {matches.map((m) => (
              <button className="line" key={m.id} onClick={() => search(m.id)}>
                {m.name}
                <b>{m.id}</b>
              </button>
            ))}
          </article>
        )}
        {tab === "search" && !matches && !profile && !busy && (
          <div className="columns">
            <article>
              <ChartNoAxesCombined />
              <h3>Статистика Rust</h3>
              <p>
                Сравни убийства и смерти, изучи стрельбу, добычу ресурсов и
                строительство. Для просмотра вход не нужен.
              </p>
            </article>
            <article>
              <Bell />
              <h3>Активность в Steam</h3>
              <p>{privacy}</p>
            </article>
          </div>
        )}
        {tab === "search" && profile && identity && (
          <>
            <article>
              <div className="person">
                {identity.avatar.startsWith("https://") && (
                  <img alt="" src={identity.avatar} />
                )}
                <div>
                  <small>
                    {identity.visible
                      ? "Steam · " + date(profile.observedAt)
                      : "Закрытый профиль"}
                  </small>
                  <div className="player-name">
                    <h2>{identity.name}</h2>
                    <PlayerStatus online={identity.visible && identity.rust} />
                  </div>
                  <a
                    href={"https://steamcommunity.com/profiles/" + identity.id}
                  >
                    {identity.id} ↗
                  </a>
                </div>
                {account.id ? (
                  <button
                    className="primary"
                    disabled={busy || (!watched && !identity.visible)}
                    onClick={() => changeWatch(identity.id, watched)}
                  >
                    {watched ? "Не отслеживать" : "Отслеживать"}
                  </button>
                ) : (
                  <a className="primary" href={login}>
                    Войти для отслеживания
                  </a>
                )}
              </div>
              <div className="pairs">
                <div className="line">
                  Всего в Rust<b>{hours(profile.progress?.minutes)}</b>
                </div>
                <div className="line">
                  За 2 недели<b>{hours(profile.progress?.recentMinutes)}</b>
                </div>
                <div className="line">
                  VAC-баны<b>{number(profile.bans.vac)}</b>
                </div>
                <div className="line">
                  Игровые баны Steam<b>{number(profile.bans.games)}</b>
                </div>
              </div>
              <p>{privacy}</p>
            </article>
            <Analytics profile={profile} />
            {!!profile.progress?.total && (
              <article>
                <details>
                  <summary>
                    Достижения · {profile.progress.unlocked.length} /{" "}
                    {profile.progress.total}
                  </summary>
                  <div className="pairs">
                    {profile.progress.unlocked.map((name, i) => (
                      <div className="line" key={i}>
                        {name}
                      </div>
                    ))}
                  </div>
                </details>
              </article>
            )}
          </>
        )}
        {tab === "watch" && (
          <article>
            <h2>Мониторинг</h2>
            <p>{privacy}</p>
            {!account.id ? (
              <a className="primary" href={login}>
                Войти через Steam
              </a>
            ) : !watches.length ? (
              <p>Открой профиль и нажми «Отслеживать».</p>
            ) : (
              watches.map((w) => (
                <div key={w.playerId} className="line">
                  <div className="player-name">
                    <button onClick={() => search(w.playerId)}>
                      {w.playerName || w.playerId}
                    </button>
                    <PlayerStatus online={w.online === true} />
                  </div>
                  <span>{w.checkedAt && date(w.checkedAt)}</span>
                  <button
                    aria-label="Не отслеживать"
                    onClick={() => changeWatch(w.playerId, true)}
                  >
                    Убрать
                  </button>
                </div>
              ))
            )}
          </article>
        )}
        {tab === "inbox" && (
          <article>
            <h2>Уведомления</h2>
            {!!unread && (
              <button
                onClick={() =>
                  perform(async () => {
                    await api(
                      "notifications/seen?through=" + notices[0].id,
                      "POST",
                      account.csrf,
                    );
                    await refresh();
                  })
                }
              >
                Прочитать все
              </button>
            )}
            {!notices.length && <p>Пока уведомлений нет.</p>}
            {notices.map((n) => (
              <button
                className="line"
                key={n.id}
                onClick={() => search(n.playerId)}
              >
                {!n.seen && "● "}
                {n.playerName} · Steam{" "}
                {n.online ? "показывает" : "перестал показывать"} Rust{" "}
                <span>{date(n.observedAt)}</span>
              </button>
            ))}
          </article>
        )}
        <footer>
          RUSTFOV &nbsp; / &nbsp; Данные Steam · Обновление профиля по запросу
          раз в 5 минут
          <details>
            <summary>Конфиденциальность</summary>
            <p>
              Вход через Steam подтверждает SteamID. Мы храним SteamID, подписки
              и уведомления на сервере приложения. Для поиска по нику имя и
              идентификатор остаются в памяти до 24 часов. Сессия использует
              cookie. Не вводи пароль Steam на этом сайте.
            </p>
          </details>
        </footer>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
