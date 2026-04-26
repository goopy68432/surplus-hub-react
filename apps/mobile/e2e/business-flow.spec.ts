import { expect, test, type Page, type Route } from "@playwright/test";

const withApiEnvelope = (data: unknown) =>
  JSON.stringify({
    status: "success",
    data,
  });

const stubExternalClerkScript = async (page: Page) => {
  await page.route("**://*.clerk.accounts.dev/**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/javascript",
      body: "",
    });
  });
};

const stubMobileBusinessApi = async (page: Page) => {
  const material = {
    id: "301",
    title: "모바일 테스트 합판",
    description: "모바일 비즈니스 플로우 검증용 자재",
    price: 28000,
    imageUrl: "",
    category: "목재",
    location: "서울",
    sellerId: "41",
    sellerName: "모바일상회",
    quantity: 8,
    quantityUnit: "개",
    tradeMethod: "DIRECT",
    status: "ACTIVE",
    createdAt: "2026-02-08T12:00:00.000Z",
  };

  await page.route("**/api/v1/**", async (route: Route) => {
    const url = route.request().url();
    const method = route.request().method();

    if (url.includes("/api/v1/users/me")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: withApiEnvelope({
          id: "11",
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

    if (url.includes("/api/v1/materials/") && method === "GET" && /\/api\/v1\/materials\/\d+$/.test(url)) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: withApiEnvelope(material),
      });
      return;
    }

    if (url.includes("/api/v1/materials/") && method === "GET") {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: withApiEnvelope([material]),
      });
      return;
    }

    if (url.includes("/api/v1/chats/rooms") && method === "POST") {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: withApiEnvelope({ id: "room-mobile-1" }),
      });
      return;
    }

    if (url.includes("/api/v1/chats/rooms/room-mobile-1/messages") && method === "GET") {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: withApiEnvelope([
          {
            id: "m-1",
            roomId: "room-mobile-1",
            senderId: "41",
            content: "모바일 채팅방 연결 완료",
            timestamp: "2026-02-08T12:02:00.000Z",
            isRead: false,
          },
        ]),
      });
      return;
    }

    if (url.includes("/api/v1/chats/rooms") && method === "GET") {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: withApiEnvelope([]),
      });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: withApiEnvelope({}),
    });
  });
};

test.describe("mobile business flow (dev e2e mode)", () => {
  test.beforeEach(async ({ page }) => {
    await stubExternalClerkScript(page);
    await stubMobileBusinessApi(page);
  });

  test("home list to detail to chat room", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("로그인이 필요합니다")).toBeVisible();

    await page.getByText("테스트 로그인", { exact: true }).click();
    await expect(page.getByText("내 주변 잉여 자재를", { exact: false })).toBeVisible();

    await page.getByText("모바일 테스트 합판").click();
    await expect(page).toHaveURL(/\/material\/301$/);
    await expect(page.getByText("판매자와 채팅")).toBeVisible();
    await expect(page.getByText("판매중")).toBeVisible();
    await expect(page.getByText("직거래")).toBeVisible();
    await expect(page.getByText("8 개")).toBeVisible();

    await page.getByText("판매자와 채팅").click();

    await expect(page).toHaveURL(/\/chat\/room-mobile-1$/);
    await expect(page.getByText("모바일 채팅방 연결 완료")).toBeVisible();
  });
});
