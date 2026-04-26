import { expect, test, type Page, type Route } from "@playwright/test";

type MaterialItem = {
  id: string;
  title: string;
  description: string;
  price: number;
  imageUrl: string;
  category: string;
  location: string;
  sellerId: string;
  sellerName: string;
  quantity?: number;
  quantityUnit?: string;
  tradeMethod?: string;
  status?: string;
  createdAt: string;
};

const seedMaterials = (): MaterialItem[] => [
  {
    id: "101",
    title: "중고 목재 팔레트",
    description: "상태 좋은 팔레트입니다.",
    price: 12000,
    imageUrl: "",
    category: "목재",
    location: "서울",
    sellerId: "21",
    sellerName: "목재상회",
    quantity: 5,
    quantityUnit: "개",
    tradeMethod: "DIRECT",
    status: "ACTIVE",
    createdAt: "2026-02-08T10:00:00.000Z",
  },
];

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

const stubBusinessApi = async (page: Page) => {
  const materials = seedMaterials();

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
          trustLevel: 87,
          mannerTemperature: 38.1,
        }),
      });
      return;
    }

    if (url.includes("/api/v1/materials/") && method === "GET" && /\/api\/v1\/materials\/\d+$/.test(url)) {
      const idMatch = url.match(/\/api\/v1\/materials\/(\d+)/);
      const id = idMatch ? idMatch[1] : "";
      const found = materials.find((item) => item.id === id);
      await route.fulfill({
        status: found ? 200 : 404,
        contentType: "application/json",
        body: withApiEnvelope(
          found ?? {
            detail: "not found",
          }
        ),
      });
      return;
    }

    if (url.includes("/api/v1/materials/") && method === "GET") {
      const parsed = new URL(url);
      const keyword = parsed.searchParams.get("keyword")?.trim();
      const filtered = keyword
        ? materials.filter((item) => item.title.includes(keyword) || item.description.includes(keyword))
        : materials;

      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: withApiEnvelope(filtered),
      });
      return;
    }

    if (url.includes("/api/v1/materials/") && method === "POST") {
      const payload = route.request().postDataJSON() as Record<string, unknown>;
      const nextId = String(1000 + materials.length);
      const created: MaterialItem = {
        id: nextId,
        title: String(payload.title ?? "새 자재"),
        description: String(payload.description ?? ""),
        price: Number(payload.price ?? 0),
        imageUrl: "",
        category: String(payload.category ?? "기타"),
        location:
          typeof payload.location === "object" && payload.location !== null
            ? String((payload.location as { address?: string }).address ?? "위치 미정")
            : "위치 미정",
        sellerId: "11",
        sellerName: "홍길동",
        quantity: Number(payload.quantity ?? 0) || undefined,
        quantityUnit: typeof payload.quantityUnit === "string" ? payload.quantityUnit : undefined,
        tradeMethod: typeof payload.tradeMethod === "string" ? payload.tradeMethod : undefined,
        status: typeof payload.status === "string" ? payload.status : "ACTIVE",
        createdAt: "2026-02-08T11:00:00.000Z",
      };
      materials.unshift(created);
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: withApiEnvelope(created),
      });
      return;
    }

    if (url.includes("/api/v1/chats/rooms") && method === "POST") {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: withApiEnvelope({ id: "room-501" }),
      });
      return;
    }

    if (url.includes("/api/v1/chats/rooms/room-501/messages") && method === "GET") {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: withApiEnvelope([
          {
            id: "m-1",
            senderId: "21",
            content: "안녕하세요. 채팅방이 열렸습니다.",
            timestamp: "2026-02-08T11:01:00.000Z",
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

    if (url.includes("/api/v1/chats/rooms/room-501/messages") && method === "POST") {
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: withApiEnvelope({
          id: "m-2",
          senderId: "11",
          content: "테스트 메시지",
          timestamp: "2026-02-08T11:02:00.000Z",
          isRead: true,
        }),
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

test.describe("business flow", () => {
  test.beforeEach(async ({ page }) => {
    await stubExternalClerkScript(page);
    await stubBusinessApi(page);
    await page.addInitScript(() => {
      localStorage.setItem("access_token", "playwright-token");
    });
  });

  test("search to detail to chat room", async ({ page }) => {
    await page.goto("/search");

    await page.getByPlaceholder("시멘트, 파이프, 목재 검색...").fill("목재");
    await page.getByRole("button", { name: "검색" }).click();

    await expect(page.getByText("중고 목재 팔레트")).toBeVisible();
    await page.getByRole("link", { name: /중고 목재 팔레트/ }).click();

    await expect(page).toHaveURL(/\/material\/101$/);
    await expect(page.getByText("목재상회")).toBeVisible();
    await expect(page.getByText("판매중")).toBeVisible();
    await expect(page.getByText("직거래")).toBeVisible();
    await expect(page.getByText("5 개")).toBeVisible();

    await page.getByRole("button", { name: "판매자와 채팅" }).click();

    await expect(page).toHaveURL(/\/chat\/room-501$/);
    await expect(page.getByText("안녕하세요. 채팅방이 열렸습니다.")).toBeVisible();
  });

  test("register then reflect in home list", async ({ page }) => {
    await page.goto("/register");

    await page.getByPlaceholder("자재명과 간단한 설명을 입력하세요").fill("신규 등록 자재");
    await page
      .getByPlaceholder("자재 상태, 보관 장소, 거래 조건 등을 자세히 적어주세요")
      .fill("테스트 등록으로 생성된 자재입니다.");
    await page.locator('input[placeholder="0"]').nth(0).fill("45000");
    await page.locator('input[placeholder="0"]').nth(1).fill("3");

    page.once("dialog", async (dialog) => {
      await dialog.accept();
    });

    await page.getByRole("button", { name: "등록" }).click();

    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByText("신규 등록 자재")).toBeVisible();
  });
});
