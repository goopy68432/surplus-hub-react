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

test.describe("auth flow", () => {
  test.beforeEach(async ({ page }) => {
    await stubExternalClerkScript(page);
  });

  test("blocks protected route for signed-out user", async ({ page }) => {
    await page.goto("/chat");

    await expect(page.getByText("채팅은 로그인 후 이용 가능합니다")).toBeVisible();
    await expect(page.getByRole("button", { name: "로그인 상태 다시 확인" })).toBeVisible();
  });

  test("allows protected route after token injection and refresh click", async ({ page }) => {
    await page.route("**/api/v1/chats/rooms**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify([
          {
            id: "room-1",
            otherUser: { id: "u-2", name: "Alice", avatarUrl: "" },
            unreadCount: 2,
            updatedAt: "2026-02-08T10:00:00.000Z",
            lastMessage: {
              id: "m-1",
              roomId: "room-1",
              senderId: "u-2",
              content: "안녕하세요",
              timestamp: "2026-02-08T10:00:00.000Z",
              isRead: false,
            },
          },
        ]),
      });
    });

    await page.goto("/chat");
    await expect(page.getByText("채팅은 로그인 후 이용 가능합니다")).toBeVisible();

    await page.evaluate(() => {
      localStorage.setItem("access_token", "playwright-token");
    });

    await page.getByRole("button", { name: "로그인 상태 다시 확인" }).click();

    await expect(page.getByRole("heading", { name: "메시지" })).toBeVisible();
    await expect(page.getByText("Alice")).toBeVisible();
  });

  test("clears local token on logout and protects routes again", async ({ page }) => {
    await page.route("**/api/v1/users/me", async (route) => {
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
    });

    await page.goto("/");
    await page.evaluate(() => {
      localStorage.setItem("access_token", "playwright-token");
    });
    await page.goto("/profile");
    await expect(page.getByText("홍길동")).toBeVisible();

    await page.getByText("로그아웃").click();
    await expect(page).toHaveURL(/\/$/);

    const token = await page.evaluate(() => localStorage.getItem("access_token"));
    expect(token).toBeNull();

    await page.goto("/chat");
    await expect(page.getByText("채팅은 로그인 후 이용 가능합니다")).toBeVisible();
  });
});
