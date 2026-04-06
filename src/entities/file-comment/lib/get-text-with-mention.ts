import { Mention } from 'types/comments'

export const getHighlightString = (mention: Mention, text: string) => {
  const regex = new RegExp(`(@${mention.mentionId})`, 'gmi')
  const subst = `<span class="file-info-sidebar-comment-item__mention">@${mention.mentionDisplayName}</span>`

  return text.replace(regex, subst)
}
