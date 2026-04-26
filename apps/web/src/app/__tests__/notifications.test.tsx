import { render, screen } from "@testing-library/react";
import NotificationsPage from "../notifications/page";
import { useChatRooms } from "@repo/core";

jest.mock("@repo/core", () => ({
  useChatRooms: jest.fn(),
}));

describe("Notifications Page", () => {
  it("renders only unread chat notifications", () => {
    (useChatRooms as jest.Mock).mockReturnValue({
      isLoading: false,
      error: null,
      data: {
        data: [
          {
            id: "room-1",
            otherUser: { name: "Alice" },
            lastMessage: { content: "안녕하세요" },
            unreadCount: 3,
          },
          {
            id: "room-2",
            otherUser: { name: "Bob" },
            lastMessage: { content: "읽음 메시지" },
            unreadCount: 0,
          },
        ],
      },
    });

    render(<NotificationsPage />);
    expect(screen.getByText("알림")).toBeInTheDocument();
    expect(screen.getByText("Alice")).toBeInTheDocument();
    expect(screen.queryByText("Bob")).toBeNull();
    expect(screen.getByText("3")).toBeInTheDocument();
  });

  it("renders empty state when unread notifications are absent", () => {
    (useChatRooms as jest.Mock).mockReturnValue({
      isLoading: false,
      error: null,
      data: { data: [] },
    });

    render(<NotificationsPage />);
    expect(screen.getByText("새 알림이 없습니다.")).toBeInTheDocument();
  });
});
