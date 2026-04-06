import { describe, it, vi, beforeEach, afterEach } from 'vitest'
import { testSaga, expectSaga } from 'redux-saga-test-plan'
import { call } from 'typed-redux-saga'
import { Comment } from 'types/comments'
import { setNotificationInfo } from 'shared/lib/universal-notification/action-creator'
import {
  handleGetFileComments,
  handleSetFileCommentsAsRead,
  handleSendFileComment,
  handleDeleteComment,
} from './file-comments-sidebar-saga'
import {
  setIsCommentsLazyLoadingActionCreator,
  setIsCommentsLoadingActionCreator,
  addCommentsActionCreator,
  setCommentsActionCreator,
  changeCommentsReadInProgressActionCreator,
  setAllCommentsReadActionCreator,
  addNewCommentActionCreator,
  addErrorToLastCommentActionCreator,
  setDeletedCommentActionCreator,
  changeSendingCommentActionCreator,
  setDeletedCommentIdActionCreator,
} from './file-comments-sidebar-reducer'
import { getFileComments } from '../api/get-file-comments'
import {
  IGetCommentsActionCreator,
  ISetCommentAsReadActionCreator,
  ISendFileCommentActionCreator,
  IDeleteFileCommentActionCreator,
} from '../lib/action-creator'
import { setCommentsReadMarker } from '../api/set-comment-read-marker'
import { createNewComment } from '../api/create-new-comment'
import { deleteFileComment } from '../api/delete-file-comment'
import { COMMENT_ACTION_NOTIFICATIONS } from '../lib/comment-action-notification'

vi.mock('../api/get-file-comments', () => ({
  getFileComments: vi.fn(),
}))

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  vi.clearAllMocks()
})

const mockedGetFileComments = vi.mocked(getFileComments)

describe('handleGetFileComments', () => {
  it('should dispatch setIsCommentsLazyLoadingActionCreator if offset is provided', () => {
    const action: IGetCommentsActionCreator = {
      type: 'GET_FILE_COMMENTS_ACTIONS',
      payload: {
        nodeId: 123,
        offset: 10,
      },
    }
    const mockComments = [{ id: 1, message: 'test comment' } as Comment]

    testSaga(handleGetFileComments, action)
      .next()
      .put(setIsCommentsLazyLoadingActionCreator(true))
      .next()
      .call(getFileComments, action.payload.nodeId, action.payload.offset)
      .next(mockComments)
      .put(addCommentsActionCreator(mockComments))
      .next()
      .isDone()
  })

  it('should dispatch setIsCommentsLoadingActionCreator if offset is not provided', () => {
    const action: IGetCommentsActionCreator = {
      type: 'GET_FILE_COMMENTS_ACTIONS',
      payload: {
        nodeId: 123,
      },
    }
    const mockComments = [{ id: 1, message: 'test comment' } as Comment]

    testSaga(handleGetFileComments, action)
      .next()
      .put(setIsCommentsLoadingActionCreator(true))
      .next()
      .call(getFileComments, action.payload.nodeId, undefined)
      .next(mockComments)
      .put(setCommentsActionCreator(mockComments))
      .next()
      .isDone()
  })

  it('should handle error and dispatch setIsCommentsLazyLoadingActionCreator and setIsCommentsLoadingActionCreator if error is caught', () => {
    const action: IGetCommentsActionCreator = {
      type: 'GET_FILE_COMMENTS_ACTIONS',
      payload: {
        nodeId: 123,
      },
    }
    const error = new Error('Test error')
    mockedGetFileComments.mockRejectedValue(error)
    expectSaga(handleGetFileComments, action)
      .put(setIsCommentsLoadingActionCreator(true))
      .provide(call(getFileComments, action.payload.nodeId), {})
      .put(setIsCommentsLazyLoadingActionCreator(false))
      .put(setIsCommentsLoadingActionCreator(false))
      .run()
  })
})

describe('handleSetFileCommentsAsRead saga', () => {
  const action: ISetCommentAsReadActionCreator = {
    type: 'SET_COMMENT_AS_READ_ACTIONS',
    payload: {
      id: 1,
    },
  }
  it('should change comments read in progress and set all comments read if setCommentsReadMarker return true', () => {
    const isAllRead = true
    testSaga(handleSetFileCommentsAsRead, action)
      .next({ payload: action.payload })
      .put(changeCommentsReadInProgressActionCreator())
      .next()
      .call(setCommentsReadMarker, action.payload.id)
      .next(isAllRead)
      .put(setAllCommentsReadActionCreator())
      .next()
      .isDone()
  })
  it('should change comments read in progress and not set all comments read if setCommentsReadMarker return false', () => {
    const isAllRead = false
    testSaga(handleSetFileCommentsAsRead, action)
      .next({ payload: action.payload })
      .put(changeCommentsReadInProgressActionCreator())
      .next()
      .call(setCommentsReadMarker, action.payload.id)
      .next(isAllRead)
      .isDone()
  })
})

describe('handleSendFileComment', () => {
  const action: ISendFileCommentActionCreator = {
    type: 'SEND_FILE_COMMENT_ACTIONS',
    payload: {
      nodeId: 123,
      comment: 'Test comment',
      proccessedComment: 'Test comment',
    },
  }
  const authState = { authReducer: { username: 'user', displayName: 'User' } }
  const mockDate = new Date('2025-01-01T10:00:00Z').toLocaleString('en-US', {
    timeZone: 'UTC',
  })

  it('should dispatch addNewCommentActionCreator with correct data', () => {
    vi.useFakeTimers()
    vi.setSystemTime(mockDate)
    const date = new Date().toUTCString()
    const newComment = {
      actorDisplayName: authState.authReducer.displayName,
      actorId: authState.authReducer.username,
      creationDateTime: date,
      isUnreadByOthers: true,
      mentions: undefined,
      message: action.payload.comment,
      sending: true,
      isNewComment: true,
    }
    testSaga(handleSendFileComment, action)
      .next()
      .select()
      .next(authState)
      .put(addNewCommentActionCreator(newComment))
      .next()
      .call(createNewComment, {
        nodeId: 123,
        username: authState.authReducer.displayName,
        userId: authState.authReducer.username,
        comment: action.payload.comment,
      })
      .next({ ...newComment, sending: false, isNewComment: false })
      .put(
        addNewCommentActionCreator({
          ...newComment,
          sending: false,
          isNewComment: false,
        }),
      )
      .next()
      .isDone()
  })
  it('should dispatch addErrorToLastCommentActionCreator if newComment is falsy', () => {
    vi.useFakeTimers()
    vi.setSystemTime(mockDate)
    const date = new Date().toUTCString()
    const newComment = {
      actorDisplayName: authState.authReducer.displayName,
      actorId: authState.authReducer.username,
      creationDateTime: date,
      isUnreadByOthers: true,
      mentions: undefined,
      message: action.payload.comment,
      sending: true,
      isNewComment: true,
    }
    testSaga(handleSendFileComment, action)
      .next()
      .select()
      .next({ authReducer: { username: 'user', displayName: 'User' } })
      .put(addNewCommentActionCreator(newComment))
      .next()
      .call(createNewComment, {
        nodeId: 123,
        username: authState.authReducer.displayName,
        userId: authState.authReducer.username,
        comment: action.payload.comment,
      })
      .next(null, new Error('createNewComment error'))
      .put(addErrorToLastCommentActionCreator())
      .next()
      .isDone()
  })
})
describe('handleDeleteComment', () => {
  const action: IDeleteFileCommentActionCreator = {
    type: 'DELETE_FILE_COMMENT_ACTIONS',
    payload: {
      nodeId: 123,
      commentId: 567,
    },
  }

  it('check correct calls order & data if comment deleted successfully', () => {
    testSaga(handleDeleteComment, action)
      .next()
      .put(
        changeSendingCommentActionCreator({
          id: action.payload.commentId,
          state: true,
        }),
      )
      .next()
      .call(deleteFileComment, action.payload)
      .next(true)
      .put(setDeletedCommentActionCreator(action.payload.commentId))
      .next()
      .put(setNotificationInfo(COMMENT_ACTION_NOTIFICATIONS.deleteSuccess))
      .next()
      .isDone()
  })
  it('check correct calls order & data if comment deleted falsy', () => {
    testSaga(handleDeleteComment, action)
      .next()
      .put(
        changeSendingCommentActionCreator({
          id: action.payload.commentId,
          state: true,
        }),
      )
      .next()
      .call(deleteFileComment, action.payload)
      .next(false)
      .put(
        changeSendingCommentActionCreator({
          id: action.payload.commentId,
          state: false,
        }),
      )
      .next()
      .put(setDeletedCommentIdActionCreator(undefined))
      .next()
      .put(setNotificationInfo(COMMENT_ACTION_NOTIFICATIONS.deleteError))
      .next()
      .isDone()
  })
  it('check correct calls order & data if comment deleted falsy', () => {
    testSaga(handleDeleteComment, action)
      .next()
      .put(
        changeSendingCommentActionCreator({
          id: action.payload.commentId,
          state: true,
        }),
      )
      .next()
      .call(deleteFileComment, action.payload)
      .throw(new Error('deleteComment error'))
      .put(setDeletedCommentIdActionCreator(undefined))
      .next()
      .put(setNotificationInfo(COMMENT_ACTION_NOTIFICATIONS.deleteError))
      .next()
      .isDone()
  })
})
