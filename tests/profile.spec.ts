import { test, expect } from "@playwright/test";

const id = "76561198000000001";
const profile = {
  identity: {
    id,
    name: "Тестовый игрок",
    avatar: "",
    visible: true,
    rust: true,
  },
  progress: { minutes: 180, recentMinutes: 60, unlocked: [], total: 0 },
  counters: {
    kill_player: 15,
    deaths: 10,
    bullet_fired: 100,
    bullet_hit_player: 32,
  },
  bans: { vac: 0, games: 0 },
  observedAt: "2026-01-01T10:00:00Z",
};

for (const [visible, rust, status] of [
  [true, true, "Онлайн"],
  [true, false, "Оффлайн"],
  [false, true, "Оффлайн"],
] as const) {
  test(`Статус ${status} при visible=${visible}, rust=${rust}`, async ({
    page,
  }) => {
    await page.route("**/auth/me", (r) =>
      r.fulfill({ json: { id: null, csrf: null } }),
    );
    await page.route("**/steam/" + id, (r) =>
      r.fulfill({
        json: { ...profile, identity: { ...profile.identity, visible, rust } },
      }),
    );
    await page.goto("/?id=" + id);
    const indicator = page.locator(".player-name .player-status");
    await expect(indicator).toHaveText(status);
    await expect(indicator).toHaveCSS(
      "color",
      visible && rust ? "rgb(99, 230, 161)" : "rgb(167, 176, 184)",
    );
    const animation = () =>
      indicator.evaluate(
        (el) => getComputedStyle(el, "::before").animationName,
      );
    expect(await animation()).toBe(visible && rust ? "presence-pulse" : "none");
    await page.emulateMedia({ reducedMotion: "reduce" });
    expect(await animation()).toBe("none");
  });
}

test("Публичный профиль и ограничения Steam на телефоне", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.route("**/auth/me", (r) =>
    r.fulfill({ json: { id: null, csrf: null } }),
  );
  await page.route("**/steam/" + id, (r) => r.fulfill({ json: profile }));
  await page.goto("/");
  await page
    .getByRole("textbox")
    .fill("https://steamcommunity.com/profiles/" + id);
  await page.getByRole("button", { name: "Найти" }).click();
  await expect(page.getByText("1,5", { exact: true })).toBeVisible();
  await expect(page.getByText(/Для статистики и уведомлений/)).toBeVisible();
  await expect(page.getByText("Войти для отслеживания")).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(375);
});

test("Подписка сохраняет SteamID64 без округления и передаёт CSRF", async ({
  page,
}) => {
  let watched = false;
  await page.route("**/api/v1/**", async (r) => {
    const req = r.request(),
      url = new URL(req.url());
    if (url.pathname.endsWith("/auth/me"))
      return r.fulfill({ json: { id, csrf: "token" } });
    if (url.pathname.endsWith("/notifications"))
      return r.fulfill({
        json: [
          {
            id: 1,
            playerId: id,
            playerName: "Тест",
            online: true,
            seen: false,
            observedAt: profile.observedAt,
          },
        ],
      });
    if (url.pathname.endsWith("/steam/" + id))
      return r.fulfill({ json: profile });
    if (url.pathname.endsWith("/watches/" + id)) {
      expect(req.headers()["x-csrf-token"]).toBe("token");
      watched = req.method() === "PUT";
      return r.fulfill({ status: 204 });
    }
    return r.fulfill({
      json: watched ? [{ playerId: id, playerName: "Тест", online: null }] : [],
    });
  });
  await page.goto("/?id=" + id);
  await page.getByRole("button", { name: "Отслеживать", exact: true }).click();
  await expect(page.getByText("Не отслеживать")).toBeVisible();
  await page.getByText("Мониторинг", { exact: true }).first().click();
  await expect(page.getByText("Оффлайн")).toBeVisible();
  await page.getByRole("button", { name: "Уведомления" }).click();
  await expect(page.getByText(/Steam показывает Rust/)).toBeVisible();
});
