import { describe, it, expect } from 'vitest'
import { postImageUrl } from './postImage'

describe('postImageUrl', () => {
  it('пустое значение → пустая строка', () => {
    expect(postImageUrl('', '/global-study/')).toBe('')
    expect(postImageUrl(undefined, '/')).toBe('')
  })
  it('относительный путь получает base', () => {
    expect(postImageUrl('assets/posts/1.jpg', '/global-study/')).toBe('/global-study/assets/posts/1.jpg')
    expect(postImageUrl('assets/posts/1.jpg', '/')).toBe('/assets/posts/1.jpg')
  })
  it('абсолютные URL не трогает', () => {
    expect(postImageUrl('https://x.com/a.jpg', '/global-study/')).toBe('https://x.com/a.jpg')
  })
})
