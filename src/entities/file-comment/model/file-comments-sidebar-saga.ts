import { AxiosError } from 'axios'
import {
  type SagaGenerator,
  put,
  call,
  takeEvery,
  select,
} from 'typed-redux-saga'
import { RootState } from 'types/redux.types'
import { setNotificationInfo } from 'shared/lib/universal-notification/action-creator'
import { createNewComment } from '../api/create-new-comment'
import { getFileComments } from '../api/get-file-comments'
import { setCommentsReadMarker } from '../api/set-comment-read-marker'
import { updateFileComment } from '../api/update-file-comment'
import { deleteFileComment } from '../api/delete-file-comment'
import {
  ISendFileCommentActionCreator,
  IGetCommentsActionCreator,
  ISetCommentAsReadActionCreator,
  IDeleteFileCommentActionCreator,
  IUpdateFileCommentActionCreator,
} from '../lib/action-creator'
import {
  setCommentsActionCreator,
  addCommentsActionCreator,
  setIsCommentsLoadingActionCreator,
  setIsCommentsLazyLoadingActionCreator,
  addNewCommentActionCreator,
  addErrorToLastCommentActionCreator,
  setAllCommentsReadActionCreator,
  changeCommentsReadInProgressActionCreator,
  changeSendingCommentActionCreator,
  setDeletedCommentActionCreator,
  clearEditingComment,
  setIsSending,
  changeEditedComment,
  setDeletedCommentIdActionCreator,
} from './file-comments-sidebar-reducer'
import {
  SEND_FILE_COMMENT_ACTIONS,
  GET_FILE_COMMENTS_ACTIONS,
  SET_COMMENT_AS_READ_ACTIONS,
  DELETE_FILE_COMMENT_ACTIONS,
  UPDATE_FILE_COMMENT_ACTIONS,
} from '../lib/action-types'
import { COMMENT_ACTION_NOTIFICATIONS } from '../lib/comment-action-notification'

export function* handleSendFileComment(
  action: ISendFileCommentActionCreator,
): SagaGenerator<void> {
  const {
    authReducer: { username, displayName },
  } = yield* select() as SagaGenerator<RootState>
  const date = new Date().toUTCString()

  yield* put(
    addNewCommentActionCreator({
      actorDisplayName: displayName ?? '',
      actorId: username ?? '',
      creationDateTime: date,
      isUnreadByOthers: true,
      mentions: undefined,
      message: action.payload.comment,
      sending: true,
      isNewComment: true,
    }),
  )

  try {
    const newComment = yield* call(createNewComment, {
      nodeId: action.payload.nodeId,
      comment: action.payload.proccessedComment,
      username: displayName as string,
      userId: username as string,
    })

    if (!newComment) {
      yield* put(addErrorToLastCommentActionCreator())
      return
    }
    yield* put(addNewCommentActionCreator(newComment))
  } catch (error) {
    yield* put(addErrorToLastCommentActionCreator())
    console.error(error)
  }
}

export function* handleGetFileComments(
  action: IGetCommentsActionCreator,
): SagaGenerator<void> {
  if (action.payload.offset) {
    yield* put(setIsCommentsLazyLoadingActionCreator(true))
  } else {
    yield* put(setIsCommentsLoadingActionCreator(true))
  }
  try {
    const commentsResponse = yield* call(
      getFileComments,
      action.payload.nodeId,
      action.payload.offset,
    )
    if (action.payload.offset) {
      yield* put(addCommentsActionCreator(commentsResponse))
    } else {
      yield* put(setCommentsActionCreator(commentsResponse))
    }
  } catch (error) {
    yield* put(setIsCommentsLazyLoadingActionCreator(false))
    yield* put(setIsCommentsLoadingActionCreator(false))
    if (error instanceof AxiosError) {
      console.error(error)
    }
  }
}

export function* handleSetFileCommentsAsRead(
  action: ISetCommentAsReadActionCreator,
): SagaGenerator<void> {
  yield* put(changeCommentsReadInProgressActionCreator())
  try {
    const isAllRead = yield* call(setCommentsReadMarker, action.payload.id)

    if (isAllRead) {
      yield* put(setAllCommentsReadActionCreator())
    }
  } catch (error) {
    console.error(error)
  }
}

export function* handleUpdateFileComment(
  action: IUpdateFileCommentActionCreator,
): SagaGenerator<void> {
  try {
    yield* put(setIsSending(true))
    const commentIsUpdated = yield* call(updateFileComment, {
      nodeId: action.payload.nodeId,
      commentId: action.payload.commentId,
      comment: action.payload.proccessedComment,
    })

    if (commentIsUpdated) {
      yield* put(clearEditingComment())
      yield* put(
        changeEditedComment({
          id: action.payload.commentId,
          message: action.payload.comment,
        }),
      )
      yield* put(setIsSending(false))
      return
    }

    yield* put(setNotificationInfo(COMMENT_ACTION_NOTIFICATIONS.updateError))
  } catch (error) {
    yield* put(setNotificationInfo(COMMENT_ACTION_NOTIFICATIONS.updateError))
    console.error(error)
  } finally {
    yield* put(setIsSending(false))
  }
}

export function* handleDeleteComment(
  action: IDeleteFileCommentActionCreator,
): SagaGenerator<void> {
  yield* put(
    changeSendingCommentActionCreator({
      id: action.payload.commentId,
      state: true,
    }),
  )

  try {
    const commentIsDeleted = yield* call(deleteFileComment, action.payload)

    if (commentIsDeleted) {
      yield* put(setDeletedCommentActionCreator(action.payload.commentId))
      yield* put(
        setNotificationInfo(COMMENT_ACTION_NOTIFICATIONS.deleteSuccess),
      )
      return
    }
    yield* put(
      changeSendingCommentActionCreator({
        id: action.payload.commentId,
        state: false,
      }),
    )
    yield* put(setDeletedCommentIdActionCreator(undefined))
    yield* put(setNotificationInfo(COMMENT_ACTION_NOTIFICATIONS.deleteError))
  } catch (error) {
    yield* put(setDeletedCommentIdActionCreator(undefined))
    yield* put(setNotificationInfo(COMMENT_ACTION_NOTIFICATIONS.deleteError))
    console.error(error)
  }
}

export function* watchFileCommentsSaga() {
  yield* takeEvery(SEND_FILE_COMMENT_ACTIONS, handleSendFileComment)
  yield* takeEvery(GET_FILE_COMMENTS_ACTIONS, handleGetFileComments)
  yield* takeEvery(SET_COMMENT_AS_READ_ACTIONS, handleSetFileCommentsAsRead)
  yield* takeEvery(UPDATE_FILE_COMMENT_ACTIONS, handleUpdateFileComment)
  yield* takeEvery(DELETE_FILE_COMMENT_ACTIONS, handleDeleteComment)
}
