import { FC, useRef, useEffect, useState } from 'react'
import classNames from 'classnames'
import { FormattedMessage, useIntl } from 'react-intl'
import type { Node } from '@some_lib/files'
import { Skeleton } from '@some_lib2/smartapp-ui'
import { useAppSelector, useAppDispatch } from 'app/store/hooks'
import { Button } from 'shared/ui/button'
import { EmptyContentPlaceholder } from 'shared/ui/empty-content-placeholder'
import { ReactComponent as ArrowIcon } from 'shared/assets/icons/arrow.svg'
import { ReactComponent as EmptyIcon } from 'shared/assets/icons/comment.svg'
import { ConfirmationModal } from 'shared/ui/confirmation-modal'
import { CreateEditFileComment } from 'features/create-edit-file-comment'
import { Loader } from 'shared/ui/loader'
import { JSONContent } from '@tiptap/core'
import { 
  FileComment, 
  setDeletedCommentIdActionCreator,
  clearEditingComment,
  sendFileCommentActionCreator,
  getCommentsActionCreator,
  deleteCommentActionCreator,
  updateCommentActionCreator,
} from 'entities/file-comment'
import { DEFAULT_LIST_LIMIT } from '../consts/list-limit'
import './styles.scss'
import { convertMentionsToIds } from '../lib/convert-mentions-to-ids'

interface IFileInfoSidebarCommentsProps {
  node: Node
  onBackClickFn: () => void
}

export const FileInfoSidebarComments: FC<IFileInfoSidebarCommentsProps> = ({
  node,
  onBackClickFn,
}) => {
  const intl = useIntl()
  const dispatch = useAppDispatch()
  const {
    comments,
    isCommentsLoading,
    isCommentsLazyLoading,
    isFullLoading,
    allCommentsRead,
    commentsReadInProgress,
    deletedCommentId,
    editingComment,
    isSending,
  } = useAppSelector((store) => store.fileCommentsSidebarReducer)
  const { username } = useAppSelector((store) => store.authReducer)
  const blockRef = useRef<HTMLDivElement>(null)
  const commentList = useRef<HTMLDivElement>(null)

  const [withoutScroll, setWithoutScroll] = useState(false)

  useEffect(() => {
    if (isCommentsLoading || comments.length === 0) {
      setWithoutScroll(false)
    } else if (
      (commentList.current?.scrollHeight ?? 0) <=
      (commentList.current?.clientHeight ?? 0)
    ) {
      setWithoutScroll(true)
    }
  }, [comments, isCommentsLoading])

  const getProccessedComments = (
    comment: string,
    jsonComment: JSONContent | null,
  ) => {
    if (jsonComment) {
      return convertMentionsToIds(jsonComment)
    }

    return comment
  }

  const sendComment = (comment: string, jsonComment: JSONContent | null) => {
    setWithoutScroll(false)
    const proccessedComment = getProccessedComments(comment, jsonComment)

    dispatch(
      sendFileCommentActionCreator({
        nodeId: node.fileid ?? 0,
        comment,
        proccessedComment,
      }),
    )
  }

  const clearComment = () => {
    dispatch(clearEditingComment())
  }

  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    if (
      isFullLoading ||
      isCommentsLoading ||
      isCommentsLazyLoading ||
      comments.length < DEFAULT_LIST_LIMIT
    )
      return
    const listHeight = commentList.current?.clientHeight ?? 0
    if (
      event.currentTarget.scrollHeight - event.currentTarget.scrollTop >=
      listHeight
    ) {
      dispatch(
        getCommentsActionCreator({
          nodeId: node.fileid ?? 0,
          offset: comments.length,
        }),
      )
    }
  }

  const updateComment = (comment: string, jsonComment: JSONContent | null) => {
    if (node.fileid && editingComment?.id) {
      const proccessedComment = getProccessedComments(comment, jsonComment)

      dispatch(
        updateCommentActionCreator({
          nodeId: node.fileid,
          commentId: editingComment.id,
          comment,
          proccessedComment,
        }),
      )
    }
  }

  const handleDeleteComment = () => {
    if (!deletedCommentId) return
    dispatch(
      deleteCommentActionCreator({
        nodeId: node.fileid ?? 0,
        commentId: deletedCommentId,
      }),
    )
  }

  const handleBackClick = () => {
    clearComment()
    onBackClickFn()
  }

  const handleCancelDeleteComment = () => {
    dispatch(setDeletedCommentIdActionCreator(undefined))
  }

  return (
    <div className='file-info-sidebar-comment' ref={blockRef}>
      <div className='file-info-sidebar-comment__header'>
        <div className='file-info-sidebar-comment__back-button'>
          <Button
            variant='ghost'
            styles={{ gap: 0 }}
            size='large'
            icon={<ArrowIcon />}
            onClick={() => handleBackClick()}
          />
        </div>
        <div className='file-info-sidebar-comment__title'>
          <FormattedMessage id={'[file info sidebar] comments title'} />
        </div>
      </div>
      <div className='file-info-sidebar-comment__content'>
        <div
          className={classNames(
            'file-info-sidebar-comment__list scrollable-hiddable',
            {
              'file-info-sidebar-comment__list--without-scroll': withoutScroll,
            },
          )}
          ref={commentList}
          onScroll={handleScroll}>
          {isCommentsLoading ? (
              <div className='file-info-sidebar-comment__item'>
                <div className='file-info-sidebar-comment__avatar'>
                  <Skeleton
                    containerRef={blockRef}
                    height={48}
                    borderRadius={24}
                    baseColor={'var(--color-bubble-replay-transparent)'}
                  />
                </div>
                <Skeleton
                  containerRef={blockRef}
                  height={134}
                  width={322}
                  borderRadius={10}
                  baseColor={'var(--color-bubble-replay-transparent)'}
                />
              </div>
          ) : comments.length ? (
            comments.map((comment) => (
              <FileComment
                key={`comment-item-${comment.id}`}
                comment={comment}
                isOwnComment={comment.actorId === username}
                allCommentsRead={allCommentsRead}
                commentsReadInProgress={commentsReadInProgress}
              />
            ))
          ) : (
            <EmptyContentPlaceholder
              icon={<EmptyIcon />}
              title={intl.formatMessage({
                id: '[file info sidebar] empty comments',
              })}
            />
          )}
          {isCommentsLazyLoading && (
            <div className='file-info-sidebar-comment__loader'>
              <Loader
                iconSize={18}
                containerStyles={{
                  height: '28px',
                  width: '28px',
                  background: 'var(--color-bg-primary)',
                  boxShadow: '0 2px 24px 0 var(--box-shadow-click)',
                  borderRadius: '50%',
                }}
              />
            </div>
          )}
        </div>
        <div className='file-info-sidebar-comment__footer'>
          <CreateEditFileComment
            itemId={node.fileid ?? 0}
            isLoading={isSending}
            editingComment={editingComment}
            onUpdateCommentFn={updateComment}
            onSaveCommentFn={sendComment}
            onClearCommentFn={clearComment}
          />
        </div>
      </div>
      <ConfirmationModal
        isModalOpen={!!deletedCommentId}
        title={intl.formatMessage({
          id: '[file comment action] delete confirm title',
        })}
        text={''}
        cancelButtonName={intl.formatMessage({ id: '[button] cancel button' })}
        confirmButtonName={intl.formatMessage({ id: '[button] delete button' })}
        cancelButtonVariant='secondary'
        cancelButtonAppearance='accent-muted'
        confirmButtonVariant='primary'
        confirmButtonAppearance='negative'
        handleCloseModal={handleCancelDeleteComment}
        cancelButtonFunction={handleCancelDeleteComment}
        confirmButtonFunction={handleDeleteComment}
        isCancelLoading={false}
        isConfirmLoading={false}
      />
    </div>
  )
}
