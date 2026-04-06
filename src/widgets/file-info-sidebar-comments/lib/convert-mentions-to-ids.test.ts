import { describe, it, expect } from 'vitest'
import { convertMentionsToIds } from './convert-mentions-to-ids'

describe('convertMentionsToIds', () => {
  it('should return empty string if arg is undefined', () => {
    expect(convertMentionsToIds(undefined)).toBe('')
  })

  it('should return text', () => {
    expect(
      convertMentionsToIds({
        type: 'text',
        text: 'Привет мир',
      }),
    ).toBe('Привет мир')
  })

  it('should convert mention in id', () => {
    expect(
      convertMentionsToIds({
        type: 'mention',
        attrs: { id: 'user_123', label: 'Иван Иванов' },
      }),
    ).toBe('@user_123')
  })

  it('should convert mention to id with quotes if id have space', () => {
    expect(
      convertMentionsToIds({
        type: 'mention',
        attrs: { id: 'user 123', label: 'Иван Иванов' },
      }),
    ).toBe('@"user 123"')
  })

  it('should return text with mention id', () => {
    const content = [
      { type: 'text', text: 'Привет ' },
      { type: 'mention', attrs: { id: 'user_123', label: 'Иван Иванов' } },
      { type: 'text', text: '!' },
    ]
    expect(convertMentionsToIds(content)).toBe('Привет @user_123!')
  })

  it('should procceed few mentions', () => {
    const node = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'Hello ' },
            { type: 'mention', attrs: { id: 'user_1', label: 'Alice' } },
            { type: 'text', text: ' and ' },
            { type: 'mention', attrs: { id: 'user_2', label: 'Bob' } },
            { type: 'text', text: '!' },
          ],
        },
      ],
    }

    expect(convertMentionsToIds(node)).toBe('Hello @user_1 and @user_2!')
  })

  it('should ignore mentions without id', () => {
    expect(
      convertMentionsToIds({
        type: 'mention',
        attrs: { label: 'NoIdUser' },
      }),
    ).toBe('')
  })
})
