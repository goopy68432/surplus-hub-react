import { expect, test, type Page } from "@playwright/test";

const stubExternalClerkScript = async (page: Page) => {
  await page.route("**://*.clerk.accounts.dev/**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/javascript",
      body: "",
    });
  });
};

const stubMobileApi = async (page: Page) => {
  await page.route("**/api/v1/**", async (route) => {
    const url = route.request().url();

    if (url.includes("/api/v1/users/me")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          id: "user-1",
          name: "홍길동",
          location: "서울",
          trustLevel: 90,
          mannerTemperature: 38.2,
          stats: {
            salesCount: 12,
            purchaseCount: 5,
            rating: 4.8,
            reviewCount: 20,
          },
        }),
      });
      return;
    }

    if (url.includes("/api/v1/materials/")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify([]),
      });
      return;
    }

    if (url.includes("/api/v1/community/posts")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify([]),
      });
      return;
    }

    if (url.includes("/api/v1/chats/rooms")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify([]),
      });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({}),
    });
  });
};

test.describe("mobile auth flow (dev e2e mode)", () => {
  test.beforeEach(async ({ page }) => {
    await stubExternalClerkScript(page);
    await stubMobileApi(page);
  });

  test("blocks app routes when signed out", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByText("로그인이 필요합니다")).toBeVisible();
    await expect(page.getByText("테스트 로그인", { exact: true })).toBeVisible();
    await expect(page.getByText("내 정보")).not.toBeVisible();
  });

  test("allows login and returns to signed-out state after logout", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("로그인이 필요합니다")).toBeVisible();

    await page.getByText("테스트 로그인", { exact: true }).click();

    await expect(page.getByText("내 주변 잉여 자재를", { exact: false })).toBeVisible();

    await page.getByText("내 정보").click();
    await expect(page.getByText("홍길동")).toBeVisible();

    await page.getByText("로그아웃").click();
    await expect(page.getByText("로그인이 필요합니다")).toBeVisible();

    const accessToken = await page.evaluate(() => localStorage.getItem("access_token"));
    expect(accessToken).toBeNull();
  });
});
