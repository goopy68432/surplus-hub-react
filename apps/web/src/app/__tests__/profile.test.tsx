import { render, screen } from '@testing-library/react'
import ProfilePage from '../profile/page'
import { useCurrentUser, useUserStats } from '@repo/core'

jest.mock('@repo/core', () => ({
  useCurrentUser: jest.fn(),
  useUserStats: jest.fn(),
}))

describe('Profile Page', () => {
  it('renders user info', () => {
    (useCurrentUser as jest.Mock).mockReturnValue({
      isLoading: false,
      data: {
        id: "user1",
        name: "Test User",
        location: "서울",
        mannerTemperature: 38.2,
        trustLevel: 90,
      },
    });
    (useUserStats as jest.Mock).mockReturnValue({
      isLoading: false,
      data: { rating: 4.5 },
    });

    render(<ProfilePage />)
    expect(screen.getByText('Test User')).toBeInTheDocument()
    expect(screen.getByText('신뢰 지수')).toBeInTheDocument()
    expect(screen.getByText(/4.5/)).toBeInTheDocument()
  })
})
