import { render, screen, fireEvent } from '@testing-library/react'
import Home from '../page'
import { useMaterials } from '@repo/core'

// Mock the hook
jest.mock('@repo/core', () => ({
  useMaterials: jest.fn(),
}))

describe('Home Page', () => {
  it('renders loading state', () => {
    (useMaterials as jest.Mock).mockReturnValue({
      isLoading: true,
      data: null,
    })
    render(<Home />)
    expect(screen.queryByText('내 주변 잉여 자재를')).toBeNull() // Should show spinner
  })

  it('renders materials list', () => {
    (useMaterials as jest.Mock).mockReturnValue({
      isLoading: false,
      data: {
        data: [
          {
            id: '1',
            title: 'Test Material',
            price: 10000,
            imageUrl: 'http://test.com/img.jpg',
            location: 'Seoul',
          },
        ],
      },
    })
    render(<Home />)
    expect(screen.getByText('내 주변 잉여 자재를')).toBeInTheDocument()
    expect(screen.getByText('Test Material')).toBeInTheDocument()
    expect(screen.getByText('10,000원')).toBeInTheDocument()
  })

  it('renders category filters', () => {
    (useMaterials as jest.Mock).mockReturnValue({ isLoading: false, data: { data: [] } })
    render(<Home />)
    expect(screen.getByText('전체')).toBeInTheDocument()
    expect(screen.getByText('목재')).toBeInTheDocument()
    
    // Test click
    fireEvent.click(screen.getByText('목재'))
    // Since state is internal, we just check if it doesn't crash
  })
})
