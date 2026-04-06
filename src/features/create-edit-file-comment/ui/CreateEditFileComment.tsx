import { FC, useState, useRef, useEffect } from 'react'
import { RichText, RichTextRef } from 'shared/ui/rich-text/rich-text'
import { useIntl } from 'react-intl'
import { Button } from 'shared/ui/button'
import { ReactComponent as SendIcon } from 'shared/assets/icons/send.svg'
import { ReactComponent as CrossIcon } from 'shared/assets/icons/cross.svg'
import { ReactComponent as CheckIcon } from 'shared/assets/icons/check.svg'
import { Comment } from 'types/comments'
import './styles.scss'
import classNames from 'classnames'
import { Loader } from 'shared'
import { JSONContent } from '@tiptap/core'

interface IFileCommentInputProps {
  itemId: number
  editingComment?: Comment
  isLoading?: boolean
  onUpdateCommentFn: (comment: string, jsonComment?: JSONContent | null) => void
  onSaveCommentFn: (comment: string, jsonComment?: JSONContent | null) => void
  onClearCommentFn: () => void
}

export const CreateEditFileComment: FC<IFileCommentInputProps> = ({
  itemId,
  editingComment,
  isLoading,
  onUpdateCommentFn,
  onSaveCommentFn,
  onClearCommentFn,
}) => {
  const intl = useIntl()
  const [newCommentContent, setNewCommentContent] = useState('')
  const inputRef = useRef<HTMLDivElement>(null)
  const editorRef = useRef<RichTextRef>(null)

  useEffect(() => {
    if (editingComment?.message) {
      setNewCommentContent(String(editingComment.message))
    } else if (editingComment === undefined) {
      setNewCommentContent('')
    }
  }, [editingComment, editingComment?.message])

  const handleEditorChange = (newContent: string) => {
    setNewCommentContent(newContent)
  }

  const handleSaveComment = (newComment: string) => {
    onSaveCommentFn(newComment, editorRef.current?.getJSON())
    setNewCommentContent('')
  }

  const handleUpdateComment = (newComment: string) => {
    onUpdateCommentFn(newComment, editorRef.current?.getJSON())
  }

  const handleClearComment = () => {
    setNewCommentContent('')
    onClearCommentFn()
  }

  const handleEditorSubmit = (newComment: string) => {
    if (editingComment !== undefined) {
      if (editingComment.message === newCommentContent) return
      handleUpdateComment(newComment)
    } else {
      handleSaveComment(newComment)
    }
  }

  return (
    <div
      className={classNames('file-comment-editor', {
        'file-comment-editor--disabled': isLoading,
      })}>
      {editingComment && (
        <div className='file-comment-editor__editing-block editing-block'>
          <h3 className='editing-block__title'>
            {intl.formatMessage({ id: '[file comment] editing' })}
          </h3>
          <p className='editing-block__message'>{editingComment.message}</p>
          <Button
            className={'editing-block__close-btn'}
            title=''
            onClick={handleClearComment}
            variant='ghost'
            size='medium'
            icon={<CrossIcon />}
          />
        </div>
      )}
      <div ref={inputRef} className='file-comment-editor__input'>
        <RichText
          ref={editorRef}
          initialContent={
            editingComment?.message ? String(editingComment.message) : ''
          }
          content={newCommentContent}
          editorClassName='file-comment-editor__editor scrollable-hiddable'
          maxLength={5000}
          placeholder={intl.formatMessage({
            id: '[file comment] input placeholder',
          })}
          mentionsOptions={{
            mentionsWrapper: inputRef,
            itemId,
            sorter: 'commenters|share-recipients',
            itemType: 'files',
          }}
          isDisabled={isLoading}
          onChangeFn={handleEditorChange}
          onEnterFn={handleEditorSubmit}
        />
        <div className='file-comment-editor__footer'>
          {editingComment ? (
            <Button
              variant='ghost'
              styles={{ gap: 0 }}
              size='large'
              icon={<CheckIcon />}
              disabled={
                !newCommentContent ||
                editingComment.message === newCommentContent ||
                isLoading
              }
              onClick={() => handleUpdateComment(newCommentContent)}
            />
          ) : (
            <Button
              className='file-comment-editor__send-btn'
              variant='ghost'
              styles={{ gap: 0 }}
              size='large'
              icon={<SendIcon />}
              disabled={!newCommentContent}
              onClick={() => handleSaveComment(newCommentContent)}
            />
          )}
        </div>
      </div>
      {isLoading && (
        <Loader
          iconSize={18}
          containerStyles={{
            height: '24px',
            width: '24px',
            background: 'var(--color-bg-primary)',
            boxShadow: '0 2px 24px 0 var(--box-shadow-click)',
            borderRadius: '50%',
            opacity: '90%',
            position: 'absolute',
            bottom: '8px',
            right: '16px',
          }}
        />
      )}
    </div>
  )
}
