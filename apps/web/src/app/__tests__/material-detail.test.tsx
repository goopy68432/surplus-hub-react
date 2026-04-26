import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import MaterialDetailPage from "../material/[id]/page";
import { useCreateChatRoom, useMaterialDetail } from "@repo/core";

const pushMock = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
  }),
}));

jest.mock("@repo/core", () => ({
  useMaterialDetail: jest.fn(),
  useCreateChatRoom: jest.fn(),
}));

describe("Material Detail Page", () => {
  beforeEach(() => {
    pushMock.mockReset();
  });

  it("renders material details from API data", () => {
    (useMaterialDetail as jest.Mock).mockReturnValue({
      isLoading: false,
      data: {
        id: "10",
        title: "고급 목재",
        description: "건조 보관 상태 양호",
        price: 50000,
        imageUrl: "",
        category: "목재",
        location: "서울 강남구",
        sellerId: "20",
        sellerName: "판매자A",
        createdAt: new Date().toISOString(),
      },
    });
    (useCreateChatRoom as jest.Mock).mockReturnValue({
      mutateAsync: jest.fn(),
      isPending: false,
    });

    render(<MaterialDetailPage params={{ id: "10" }} />);
    expect(screen.getAllByText("고급 목재").length).toBeGreaterThan(0);
    expect(screen.getByText("건조 보관 상태 양호")).toBeInTheDocument();
    expect(screen.getByText("50,000원")).toBeInTheDocument();
    expect(screen.getByText("판매자와 채팅")).toBeInTheDocument();
  });

  it("creates chat room and navigates to the created room", async () => {
    const createRoomMock = jest.fn().mockResolvedValue({ id: "777" });

    (useMaterialDetail as jest.Mock).mockReturnValue({
      isLoading: false,
      data: {
        id: "10",
        title: "고급 목재",
        description: "건조 보관 상태 양호",
        price: 50000,
        imageUrl: "",
        category: "목재",
        location: "서울 강남구",
        sellerId: "20",
        sellerName: "판매자A",
        createdAt: new Date().toISOString(),
      },
    });
    (useCreateChatRoom as jest.Mock).mockReturnValue({
      mutateAsync: createRoomMock,
      isPending: false,
    });

    render(<MaterialDetailPage params={{ id: "10" }} />);
    fireEvent.click(screen.getByRole("button", { name: "판매자와 채팅" }));

    await waitFor(() => {
      expect(createRoomMock).toHaveBeenCalledWith({ materialId: 10, sellerId: 20 });
      expect(pushMock).toHaveBeenCalledWith("/chat/777");
    });
  });
});
