import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import SearchPage from "../search/page";
import { useMaterials } from "@repo/core";

jest.mock("@repo/core", () => ({
  useMaterials: jest.fn(),
}));

describe("Search Page", () => {
  it("renders search results", () => {
    (useMaterials as jest.Mock).mockReturnValue({
      isLoading: false,
      error: null,
      data: {
        data: [
          {
            id: "1",
            title: "목재 자재",
            description: "상태 양호",
            price: 12000,
            location: "서울",
          },
        ],
      },
    });

    render(<SearchPage />);
    expect(screen.getByRole("heading", { name: "검색" })).toBeInTheDocument();
    expect(screen.getByText("목재 자재")).toBeInTheDocument();
    expect(screen.getByText("12,000원")).toBeInTheDocument();
  });

  it("submits keyword and updates query params", async () => {
    (useMaterials as jest.Mock).mockReturnValue({
      isLoading: false,
      error: null,
      data: { data: [] },
    });

    render(<SearchPage />);
    fireEvent.change(screen.getByPlaceholderText("시멘트, 파이프, 목재 검색..."), {
      target: { value: "목재" },
    });
    fireEvent.click(screen.getByRole("button", { name: "검색" }));

    await waitFor(() => {
      expect(useMaterials).toHaveBeenLastCalledWith(
        expect.objectContaining({
          keyword: "목재",
          page: 1,
          limit: 20,
        })
      );
    });
  });
});
