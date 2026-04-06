import { FC, useRef, useEffect, useState, MouseEvent } from 'react'
import classNames from 'classnames'
import { intl } from 'shared/lib/intl'
import { useAppDispatch } from 'app/store/hooks'
import { Comment, Mention } from 'types/comments'
import { UserCard } from 'shared/ui/user-card'
import { Avatar } from 'shared/ui/avatar'
import { formattedFullTime } from 'shared/lib/format-date-time'
import { ReactComponent as ClockIcon } from 'shared/assets/icons/clock.svg'
import { ReactComponent as DoubleCheckIcon } from 'shared/assets/icons/double-check.svg'
import { ReactComponent as ErrorIcon } from 'shared/assets/icons/error.svg'
import { ContextMenu, MenuItem } from 'shared/ui/context-menu'
import { ReactComponent as DeleteIcon } from 'shared/assets/icons/delete.svg'
import { ReactComponent as EditIcon } from 'shared/assets/icons/edit.svg'
import { ReactComponent as InfoIcon } from 'shared/assets/icons/info.svg'
import { getHighlightString } from '../lib/get-text-with-mention'
import { setCommentAsReadActionCreator } from '../lib/action-creator'
import {
  setDeletedCommentIdActionCreator,
  setEditingComment,
} from '../model/file-comments-sidebar-reducer'

import './styles.scss'

interface IFileInfoSidebarCommentItemProps {
  comment: Comment
  isOwnComment: boolean
  allCommentsRead: boolean
  commentsReadInProgress: boolean
}

export const FileComment: FC<
  IFileInfoSidebarCommentItemProps
> = ({ comment, isOwnComment, allCommentsRead, commentsReadInProgress }) => {
  const dispatch = useAppDispatch()
  const commentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (
      commentsReadInProgress ||
      allCommentsRead ||
      isOwnComment ||
      !comment.isUnreadByOthers
    )
      return
    const currentElement = commentRef.current
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          dispatch(setCommentAsReadActionCreator({ id: comment.objectId ?? 0 }))
          if (currentElement) {
            observer.observe(currentElement)
          }
        }
      },
      {
        rootMargin: '12px',
        threshold: 0.2,
      },
    )
    if (currentElement) {
      observer.observe(currentElement)
    }

    return () => {
      observer.disconnect()
    }
  }, [
    commentRef,
    allCommentsRead,
    isOwnComment,
    commentsReadInProgress,
    comment.isUnreadByOthers,
    comment.objectId,
    dispatch,
  ])

  const [isContextMenuOpen, setIsContextMenuOpen] = useState(false)
  const [contextMenuCoords, setContextMenuCoords] = useState<{
    x: number
    y: number
  }>({
    x: 0,
    y: 0,
  })
  const menuItems: MenuItem[] = [
    {
      title: intl.formatMessage({
        id: '[file comment action] edit',
      }),
      icon: <EditIcon fill='currentColor' />,
      action: () => {
        dispatch(setEditingComment(comment.id))
      },
    },
    {
      title: intl.formatMessage({
        id: '[file comment action] info',
      }),
      icon: <InfoIcon fill='currentColor' />,
      action: () => {},
    },
    {
      title: intl.formatMessage({
        id: '[file comment action] delete',
      }),
      icon: <DeleteIcon fill='currentColor' />,
      isNegativeAction: true,
      action: () => {
        dispatch(setDeletedCommentIdActionCreator(comment.id ?? 0))
      },
    },
  ]

  const handleContextMenuClose = () => {
    setIsContextMenuOpen(false)
  }

  const date = formattedFullTime(new Date(comment.creationDateTime), {
    format: { timeStyle: 'short' },
  })

  const preparedMessage = () => {
    let text = comment.message
    if (!comment.mentions?.mention) return text
    if (
      Array.isArray(comment.mentions.mention) &&
      comment.mentions.mention.length
    ) {
      comment.mentions.mention.forEach((mention) => {
        text = getHighlightString(mention, text)
      })
    } else {
      text = getHighlightString(comment.mentions.mention as Mention, text)
    }
    return text
  }

  const handleContextMenu = (e: MouseEvent<HTMLElement>) => {
    if (comment.isDeleted) return
    e.preventDefault()
    setIsContextMenuOpen(true)
    setContextMenuCoords({
      x: e.clientX,
      y: e.clientY,
    })
  }

  return (
    <div
      ref={commentRef}
      className={classNames('file-info-sidebar-comment-item', {
        'file-info-sidebar-comment-item--own': isOwnComment,
        'file-info-sidebar-comment-item--selected': isContextMenuOpen,
      })}
      onContextMenu={handleContextMenu}>
      {!isOwnComment && (
        <div className='file-info-sidebar-comment-item__avatar'>
          <Avatar size={48} username={comment.actorId} />
        </div>
      )}
      <div
        className={classNames('file-info-sidebar-comment-item__content', {
          'file-info-sidebar-comment-item__content--own': isOwnComment,
        })}>
        {!isOwnComment && (
          <div className='file-info-sidebar-comment-item__user-info'>
            <UserCard
              className='file-info-sidebar-comment-item__user-card'
              username={comment.actorId}
              displayName={comment.actorDisplayName}
              withoutAvatar
            />
          </div>
        )}
        {comment.isDeleted ? (
          <div className='file-info-sidebar-comment-item__text file-info-sidebar-comment-item__text--deleted'>
            {intl.formatMessage({
              id: '[file comment] deleted comment message',
            })}
          </div>
        ) : (
          <div
            className='file-info-sidebar-comment-item__text'
            /* eslint-disable react/no-danger */
            dangerouslySetInnerHTML={{ __html: preparedMessage() }}
          />
        )}
        <div className='file-info-sidebar-comment-item__info'>
          {comment.isChanged && (
            <div className='file-info-sidebar-comment-item__changed'>
              {intl.formatMessage({
                id: '[file comment] changed',
              })}
            </div>
          )}
          <div className='file-info-sidebar-comment-item__time'>{date}</div>
          {isOwnComment && (
            <div className='file-info-sidebar-comment-item__status'>
              {comment.sending ? (
                <ClockIcon
                  fill='var(--color-icon-secondary)'
                  width={16}
                  height={16}
                />
              ) : (
                <DoubleCheckIcon
                  fill={
                    comment.isUnreadByOthers
                      ? 'var(--color-icon-secondary)'
                      : 'var(--color-icon-accent)'
                  }
                  width={16}
                  height={16}
                />
              )}
            </div>
          )}
        </div>
      </div>
      {comment.withError && (
        <div className='file-info-sidebar-comment-item__error'>
          <ErrorIcon fill='var(--color-icon-negative)' width={16} height={16} />
        </div>
      )}
      <ContextMenu
        open={isContextMenuOpen}
        position={contextMenuCoords}
        placement='bottom'
        distance={10}
        items={menuItems}
        onClose={handleContextMenuClose}
        maxWidth={167}
      />
    </div>
  )
}
