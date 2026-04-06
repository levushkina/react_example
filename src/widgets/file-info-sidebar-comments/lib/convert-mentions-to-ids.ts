import type { JSONContent } from '@tiptap/react'

export const convertMentionsToIds = (
  textNode?: JSONContent | JSONContent[],
): string => {
  if (!textNode) return ''

  if (Array.isArray(textNode)) {
    return textNode.map(convertMentionsToIds).join('')
  }

  if (textNode.type === 'text') {
    return textNode.text ?? ''
  }

  if (textNode.type === 'mention') {
    const id = textNode.attrs?.id as string
    if (!id) return ''

    if (id.includes(' ')) {
      return `@"${id}"`
    }

    return `@${id}`
  }

  if (textNode.content) {
    return convertMentionsToIds(textNode.content)
  }

  return ''
}
