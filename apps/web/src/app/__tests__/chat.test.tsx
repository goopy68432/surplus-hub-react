import { render, screen } from '@testing-library/react'
import ChatListPage from '../chat/page'
import { useChatRooms } from '@repo/core'

jest.mock('@repo/core', () => ({
  useChatRooms: jest.fn(),
}))

describe('Chat List Page', () => {
  it('renders chat list', () => {
    (useChatRooms as jest.Mock).mockReturnValue({
      isLoading: false,
      data: {
        data: [
          {
            id: '1',
            otherUser: { name: 'Alice', avatarUrl: '' },
            lastMessage: { content: 'Hello' },
            updatedAt: new Date().toISOString(),
            unreadCount: 2,
          },
        ],
      },
    })
    render(<ChatListPage />)
    expect(screen.getByText('메시지')).toBeInTheDocument()
    expect(screen.getByText('Alice')).toBeInTheDocument()
    expect(screen.getByText('2')).toBeInTheDocument() // Unread badge
  })
})
