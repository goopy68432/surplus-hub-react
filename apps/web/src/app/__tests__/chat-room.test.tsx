import { fireEvent, render, screen } from "@testing-library/react";
import ChatRoomPage from "../chat/[id]/page";
import { useChatMessages, useCurrentUser, useSendMessage } from "@repo/core";

jest.mock("@repo/core", () => ({
  useChatMessages: jest.fn(),
  useCurrentUser: jest.fn(),
  useSendMessage: jest.fn(),
}));

describe("Chat Room Page", () => {
  beforeAll(() => {
    window.HTMLElement.prototype.scrollIntoView = jest.fn();
  });

  it("renders chat messages and marks mine using current user id", () => {
    (useCurrentUser as jest.Mock).mockReturnValue({
      data: { id: "user-1" },
    });
    (useChatMessages as jest.Mock).mockReturnValue({
      isLoading: false,
      data: {
        data: [
          {
            id: "m1",
            roomId: "100",
            senderId: "user-1",
            content: "내 메시지",
            timestamp: new Date().toISOString(),
            isRead: true,
          },
          {
            id: "m2",
            roomId: "100",
            senderId: "user-2",
            content: "상대 메시지",
            timestamp: new Date().toISOString(),
            isRead: true,
          },
        ],
      },
    });
    (useSendMessage as jest.Mock).mockReturnValue({
      mutate: jest.fn(),
    });

    const { container } = render(<ChatRoomPage params={{ id: "100" }} />);
    expect(screen.getByText("내 메시지")).toBeInTheDocument();
    expect(screen.getByText("상대 메시지")).toBeInTheDocument();
    expect(container.querySelectorAll("div.justify-end").length).toBeGreaterThan(0);
    expect(container.querySelectorAll("div.justify-start").length).toBeGreaterThan(0);
  });

  it("sends message with room context", () => {
    const sendMock = jest.fn();

    (useCurrentUser as jest.Mock).mockReturnValue({
      data: { id: "user-1" },
    });
    (useChatMessages as jest.Mock).mockReturnValue({
      isLoading: false,
      data: { data: [] },
    });
    (useSendMessage as jest.Mock).mockReturnValue({
      mutate: sendMock,
    });

    render(<ChatRoomPage params={{ id: "101" }} />);
    fireEvent.change(screen.getByPlaceholderText("메시지를 입력하세요..."), {
      target: { value: "hello" },
    });
    fireEvent.click(screen.getByRole("button", { name: "전송" }));

    expect(sendMock).toHaveBeenCalledWith({ roomId: "101", content: "hello" });
  });
});
