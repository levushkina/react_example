import { describe, it, expect } from 'vitest'
import { Comment } from 'types/comments'
import {
  setCommentsActionCreator,
  addCommentsActionCreator,
  setIsCommentsLoadingActionCreator,
  setIsCommentsLazyLoadingActionCreator,
  addNewCommentActionCreator,
  addErrorToLastCommentActionCreator,
  changeSendingCommentActionCreator,
  changeCommentsReadInProgressActionCreator,
  setAllCommentsReadActionCreator,
  setDeletedCommentActionCreator,
  setDeletedCommentIdActionCreator,
  initialState,
  fileCommentsSidebarReducer,
} from './file-comments-sidebar-reducer'

describe('fileCommentsSidebarReducerSlice', () => {
  it('should handle setCommentsActionCreator', () => {
    const comment = { id: 1, message: 'test comment' } as Comment
    const action = setCommentsActionCreator([comment])
    const expectedState = {
      ...initialState,
      comments: [comment],
      isCommentsLazyLoading: false,
      isFullLoading: true,
    }
    expect(fileCommentsSidebarReducer(initialState, action)).toEqual(
      expectedState,
    )
  })

  it('should handle addCommentsActionCreator', () => {
    const state = {
      ...initialState,
      comments: [{ id: 1, message: 'test comment' } as Comment],
    }
    const action = addCommentsActionCreator([
      { id: 2, message: 'test comment 2' } as Comment,
    ])
    const expectedState = {
      ...initialState,
      comments: [
        { id: 1, message: 'test comment' },
        { id: 2, message: 'test comment 2' },
      ],
      isFullLoading: true,
    }
    expect(fileCommentsSidebarReducer(state, action)).toEqual(expectedState)
  })

  it('correct change isCommentsLoading on action setIsCommentsLoadingActionCreator', () => {
    const action = setIsCommentsLoadingActionCreator(true)
    const expectedState = {
      ...initialState,
      isCommentsLoading: true,
    }
    expect(fileCommentsSidebarReducer(initialState, action)).toEqual(
      expectedState,
    )
  })

  it('correct change isCommentsLazyLoading on action setIsCommentsLazyLoadingActionCreator', () => {
    const action = setIsCommentsLazyLoadingActionCreator(true)
    const expectedState = {
      ...initialState,
      isCommentsLazyLoading: true,
    }
    expect(fileCommentsSidebarReducer(initialState, action)).toEqual(
      expectedState,
    )
  })

  it('correct update comments on addNewCommentActionCreator if comments is empty', () => {
    const action = addNewCommentActionCreator({
      id: 3,
      message: 'new comment',
      isNewComment: true,
    } as Comment)
    const expectedState = {
      ...initialState,
      comments: [{ id: 3, message: 'new comment', isNewComment: true }],
    }
    expect(fileCommentsSidebarReducer(initialState, action)).toEqual(
      expectedState,
    )
  })

  it('correct update comment on addNewCommentActionCreator if comment placeholder not exist', () => {
    const comment1 = { id: 1, message: 'test comment' } as Comment
    const comment2 = {
      id: 2,
      message: 'test comment 2',
      isNewComment: true,
    } as Comment
    const state = {
      ...initialState,
      comments: [comment1],
    }
    const action = addNewCommentActionCreator(comment2)
    const expectedState = {
      ...initialState,
      comments: [comment2, comment1],
    }
    expect(fileCommentsSidebarReducer(state, action)).toEqual(expectedState)
  })

  it('correct update comment on addNewCommentActionCreator if comment placeholder exist', () => {
    const comment1 = { id: 1, message: 'test comment' } as Comment
    const commentPlaceholder = {
      id: 2,
      message: 'test comment 2',
      isNewComment: true,
    } as Comment
    const comment2 = {
      id: 2,
      message: 'test comment 2',
      actorDisplayName: 'John Doe',
    } as Comment
    const state = {
      ...initialState,
      comments: [commentPlaceholder, comment1],
    }
    const action = addNewCommentActionCreator(comment2)
    const expectedState = {
      ...initialState,
      comments: [comment2, comment1],
    }
    expect(fileCommentsSidebarReducer(state, action)).toEqual(expectedState)
  })

  it('correct change comment withError on action addErrorToLastCommentActionCreator', () => {
    const state = {
      ...initialState,
      comments: [
        {
          id: 1,
          message: 'test comment',
          isNewComment: true,
          sending: false,
          withError: false,
        } as Comment,
      ],
    }
    const action = addErrorToLastCommentActionCreator()
    const expectedState = {
      ...initialState,
      comments: [
        {
          id: 1,
          message: 'test comment',
          isNewComment: true,
          sending: false,
          withError: true,
        } as Comment,
      ],
    }
    expect(fileCommentsSidebarReducer(state, action)).toEqual(expectedState)
  })

  it('correct change comment sending on action changeSendingLastCommentActionCreator', () => {
    const state = {
      ...initialState,
      comments: [
        {
          id: 1,
          message: 'test comment',
          isNewComment: true,
          sending: true,
          withError: false,
        } as Comment,
        {
          id: 2,
          message: 'test comment',
          isNewComment: true,
          sending: true,
          withError: false,
        } as Comment,
      ],
    }
    const action = changeSendingCommentActionCreator({ id: 1, state: false })
    const expectedState = {
      ...initialState,
      comments: [
        {
          id: 1,
          message: 'test comment',
          isNewComment: true,
          sending: false,
          withError: false,
        } as Comment,
        {
          id: 2,
          message: 'test comment',
          isNewComment: true,
          sending: true,
          withError: false,
        } as Comment,
      ],
    }
    expect(fileCommentsSidebarReducer(state, action)).toEqual(expectedState)
  })
  it('change commentsReadInProgress on action changeCommentsReadInProgressActionCreator', () => {
    const action = changeCommentsReadInProgressActionCreator()
    const expectedState = {
      ...initialState,
      commentsReadInProgress: true,
    }
    expect(fileCommentsSidebarReducer(initialState, action)).toEqual(
      expectedState,
    )
  })
  it('change allCommentsRead & commentsReadInProgress on action setAllCommentsReadActionCreator', () => {
    const state = {
      ...initialState,
      allCommentsRead: false,
      commentsReadInProgress: true,
    }
    const action = setAllCommentsReadActionCreator()
    const expectedState = {
      ...initialState,
      allCommentsRead: true,
      commentsReadInProgress: false,
    }
    expect(fileCommentsSidebarReducer(state, action)).toEqual(expectedState)
  })
  it('correct change comment isDeleted & sending on action setDeletedCommentActionCreator', () => {
    const state = {
      ...initialState,
      comments: [
        {
          id: 1,
          message: 'test comment',
          sending: true,
          isDeleted: false,
        } as Comment,
        {
          id: 2,
          message: 'test comment2',
          sending: false,
        } as Comment,
      ],
      deletedCommentId: 1,
    }
    const action = setDeletedCommentActionCreator(1)
    const expectedState = {
      ...initialState,
      comments: [
        {
          id: 1,
          message: 'test comment',
          sending: false,
          isDeleted: true,
        } as Comment,
        {
          id: 2,
          message: 'test comment2',
          sending: false,
        } as Comment,
      ],
      deletedCommentId: undefined,
    }
    expect(fileCommentsSidebarReducer(state, action)).toEqual(expectedState)
  })
  it('correct change deletedCommentId on action setDeletedCommentIdActionCreator', () => {
    const state = {
      ...initialState,
      deletedCommentId: undefined,
    }
    const action = setDeletedCommentIdActionCreator(1)
    const expectedState = {
      ...initialState,
      deletedCommentId: 1,
    }
    const action2 = setDeletedCommentIdActionCreator(undefined)
    const expectedState2 = {
      ...initialState,
      deletedCommentId: undefined,
    }
    expect(fileCommentsSidebarReducer(state, action)).toEqual(expectedState)
    expect(fileCommentsSidebarReducer(state, action2)).toEqual(expectedState2)
  })
})
