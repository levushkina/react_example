import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { Comment } from 'types/comments'
import { IFileCommentSidebarReducer } from 'types/reducers'
import { DEFAULT_LIST_LIMIT } from '../consts/list-limit'

export const initialState: IFileCommentSidebarReducer = {
  comments: [],
  isCommentsLoading: false,
  isCommentsLazyLoading: false,
  isFullLoading: false,
  commentsReadInProgress: false,
  allCommentsRead: false,
  deletedCommentId: undefined,
  editingComment: undefined,
  isSending: false,
}

const fileCommentsSidebarReducerSlice = createSlice({
  name: 'fileCommentsSidebarReducerSlice',
  initialState,
  reducers: {
    setCommentsActionCreator: (state, action: PayloadAction<Comment[]>) => {
      state.allCommentsRead = false
      state.comments = action.payload
      state.isCommentsLoading = false
      state.isFullLoading = action.payload.length < DEFAULT_LIST_LIMIT
    },
    addCommentsActionCreator: (state, action: PayloadAction<Comment[]>) => {
      state.comments = [...state.comments, ...action.payload]
      state.isCommentsLazyLoading = false
      state.isFullLoading = action.payload.length < DEFAULT_LIST_LIMIT
    },
    setIsCommentsLoadingActionCreator: (
      state,
      action: PayloadAction<boolean>,
    ) => {
      state.isCommentsLoading = action.payload
    },
    setIsCommentsLazyLoadingActionCreator: (
      state,
      action: PayloadAction<boolean>,
    ) => {
      state.isCommentsLazyLoading = action.payload
    },

    addNewCommentActionCreator: (state, action: PayloadAction<Comment>) => {
      const commentPlaceholderIndex = state.comments.findIndex(
        (comment) => comment.isNewComment,
      )
      if (commentPlaceholderIndex !== -1) {
        state.comments.splice(commentPlaceholderIndex, 1)
      }
      state.comments = [action.payload, ...state.comments]
    },
    addErrorToLastCommentActionCreator: (state) => {
      if (state.comments[state.comments.length - 1].isNewComment) {
        state.comments[state.comments.length - 1].sending = false
        state.comments[state.comments.length - 1].withError = true
      }
    },
    changeSendingCommentActionCreator: (
      state,
      action: PayloadAction<{ id: number; state: boolean }>,
    ) => {
      const commentItem = state.comments.find(
        (comment) => comment.id === action.payload.id,
      )
      if (commentItem) {
        commentItem.sending = action.payload.state
      }
    },
    setDeletedCommentActionCreator: (state, action: PayloadAction<number>) => {
      const commentItem = state.comments.find(
        (comment) => comment.id === action.payload,
      )
      if (commentItem) {
        commentItem.isDeleted = true
        commentItem.sending = false
      }
      state.deletedCommentId = undefined
    },
    setEditingComment: (state, action: PayloadAction<number>) => {
      const commentItem = state.comments.find(
        (comment) => comment.id === action.payload,
      )

      state.editingComment = commentItem
    },
    changeEditedComment: (
      state,
      action: PayloadAction<{ id: number; message: string }>,
    ) => {
      const commentItem = state.comments.find(
        (comment) => comment.id === action.payload.id,
      )
      if (commentItem) {
        commentItem.isChanged = true
        commentItem.message = action.payload.message
      }
    },
    clearEditingComment: (state) => {
      state.editingComment = undefined
    },
    setIsSending: (state, action: PayloadAction<boolean>) => {
      state.isSending = action.payload
    },
    changeCommentsReadInProgressActionCreator: (state) => {
      state.commentsReadInProgress = true
    },
    setAllCommentsReadActionCreator: (state) => {
      state.allCommentsRead = true
      state.commentsReadInProgress = false
    },
    setDeletedCommentIdActionCreator: (
      state,
      action: PayloadAction<number | undefined>,
    ) => {
      state.deletedCommentId = action.payload
    },
  },
})

export const {
  setCommentsActionCreator,
  addCommentsActionCreator,
  setIsCommentsLoadingActionCreator,
  setIsCommentsLazyLoadingActionCreator,
  addNewCommentActionCreator,
  addErrorToLastCommentActionCreator,
  changeSendingCommentActionCreator,
  setAllCommentsReadActionCreator,
  changeCommentsReadInProgressActionCreator,
  setEditingComment,
  clearEditingComment,
  changeEditedComment,
  setIsSending,
  setDeletedCommentActionCreator,
  setDeletedCommentIdActionCreator,
} = fileCommentsSidebarReducerSlice.actions
export const { reducer: fileCommentsSidebarReducer } =
  fileCommentsSidebarReducerSlice
