import { fireEvent, render, screen } from "@testing-library/react";
import CommunityPage from "../community/page";
import { useCommunityPosts } from "@repo/core";

jest.mock("@repo/core", () => ({
  useCommunityPosts: jest.fn(),
}));

const allPosts = [
  {
    id: "1",
    title: "QnA post",
    content: "질문 내용",
    category: "질문/답변",
    authorId: "1",
    authorName: "작성자A",
    views: 10,
    likesCount: 2,
    createdAt: new Date().toISOString(),
  },
  {
    id: "2",
    title: "Know-how post",
    content: "노하우 내용",
    category: "노하우",
    authorId: "2",
    authorName: "작성자B",
    views: 20,
    likesCount: 5,
    createdAt: new Date().toISOString(),
  },
];

describe("Community Page", () => {
  beforeEach(() => {
    (useCommunityPosts as jest.Mock).mockImplementation((params?: { category?: string }) => {
      const category = params?.category;
      return {
        isLoading: false,
        error: null,
        data: {
          data: category ? allPosts.filter((post) => post.category === category) : allPosts,
        },
      };
    });
  });

  it("renders header and categories", () => {
    render(<CommunityPage />);
    expect(screen.getByText("커뮤니티 게시판")).toBeInTheDocument();
    expect(screen.getAllByText("질문/답변")[0]).toBeInTheDocument();
    expect(screen.getByText("QnA post")).toBeInTheDocument();
  });

  it("filters posts by category", () => {
    render(<CommunityPage />);
    fireEvent.click(screen.getByRole("button", { name: "질문/답변" }));

    expect(screen.getByText("QnA post")).toBeInTheDocument();
    expect(screen.queryByText("Know-how post")).toBeNull();
  });
});
