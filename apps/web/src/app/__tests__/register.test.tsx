import { render, screen, fireEvent } from '@testing-library/react'
import RegisterPage from '../register/page'
import { useCreateMaterial } from '@repo/core'

// Mock useRouter
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    back: jest.fn(),
  }),
}))

jest.mock('@repo/core', () => ({
  useCreateMaterial: jest.fn(),
}))

describe('Register Page', () => {
  beforeEach(() => {
    ;(useCreateMaterial as jest.Mock).mockReturnValue({
      mutateAsync: jest.fn(),
      isPending: false,
    })
  })

  it('renders form fields', () => {
    render(<RegisterPage />)
    expect(screen.getByText('자재 등록하기')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('자재명과 간단한 설명을 입력하세요')).toBeInTheDocument()
  })

  it('validates required fields', () => {
    window.alert = jest.fn()
    render(<RegisterPage />)
    const submitBtn = screen.getByText('등록')
    fireEvent.click(submitBtn)
    
    // Button should be disabled initially if logic is correct, or alert shows
    // Based on implementation: disabled={isLoading || !form.title || !form.price}
    expect(submitBtn).toBeDisabled()
  })

  it('allows input entry', () => {
    render(<RegisterPage />)
    const titleInput = screen.getByPlaceholderText('자재명과 간단한 설명을 입력하세요')
    fireEvent.change(titleInput, { target: { value: 'Test Item' } })
    expect(titleInput).toHaveValue('Test Item')
  })
})
