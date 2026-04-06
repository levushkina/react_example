import { describe, it, expect } from 'vitest'
import { Mention } from 'types/comments'
import { getHighlightString } from './get-text-with-mention'

const mention: Mention = {
  mentionId: 'user123',
  mentionDisplayName: 'John Doe',
  mentionType: 'user',
}

describe('getHighlightString', () => {
  it('should replace mention with highlighted span', () => {
    const text = 'Hello @user123, how are you?'
    const expected =
      'Hello <span class="file-info-sidebar-comment-item__mention">@John Doe</span>, how are you?'
    expect(getHighlightString(mention, text)).toEqual(expected)
  })

  it('should handle multiple mention', () => {
    const text = 'Hello @user123. @user123, how are you?'
    const expected =
      'Hello <span class="file-info-sidebar-comment-item__mention">@John Doe</span>. <span class="file-info-sidebar-comment-item__mention">@John Doe</span>, how are you?'
    expect(getHighlightString(mention, text)).toEqual(expected)
  })

  it('should return original text if mention is not found', () => {
    const text = 'Hello world, how are you?'
    expect(getHighlightString(mention, text)).toEqual(text)
  })
})
