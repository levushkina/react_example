import { createAction } from '@reduxjs/toolkit'
import {
  SEND_FILE_COMMENT_ACTIONS,
  GET_FILE_COMMENTS_ACTIONS,
  SET_COMMENT_AS_READ_ACTIONS,
  DELETE_FILE_COMMENT_ACTIONS,
  UPDATE_FILE_COMMENT_ACTIONS,
} from './action-types'

export interface ISendFileCommentPayload {
  nodeId: number
  comment: string
  proccessedComment: string
}
export interface IGetFileCommentPayload {
  nodeId: number
  offset?: number
}

export interface ISetFileCommentPayload {
  id: number
}

export interface IUpdateFileCommentPayload {
  nodeId: number
  commentId: number
  comment: string
  proccessedComment: string
}

export interface ISendFileCommentActionCreator {
  readonly type: typeof SEND_FILE_COMMENT_ACTIONS
  payload: ISendFileCommentPayload
}

export interface IGetCommentsActionCreator {
  readonly type: typeof GET_FILE_COMMENTS_ACTIONS
  payload: IGetFileCommentPayload
}

export interface ISetCommentAsReadActionCreator {
  readonly type: typeof SET_COMMENT_AS_READ_ACTIONS
  payload: ISetFileCommentPayload
}

export interface IDeleteFileCommentPayload {
  nodeId: number
  commentId: number
}

export interface IDeleteFileCommentActionCreator {
  readonly type: typeof DELETE_FILE_COMMENT_ACTIONS
  payload: IDeleteFileCommentPayload
}

export interface IUpdateFileCommentActionCreator {
  readonly type: typeof UPDATE_FILE_COMMENT_ACTIONS
  payload: IUpdateFileCommentPayload
}

export const sendFileCommentActionCreator =
  createAction<ISendFileCommentPayload>(SEND_FILE_COMMENT_ACTIONS)

export const getCommentsActionCreator = createAction<IGetFileCommentPayload>(
  GET_FILE_COMMENTS_ACTIONS,
)

export const setCommentAsReadActionCreator =
  createAction<ISetFileCommentPayload>(SET_COMMENT_AS_READ_ACTIONS)

export const updateCommentActionCreator =
  createAction<IUpdateFileCommentPayload>(UPDATE_FILE_COMMENT_ACTIONS)

export const deleteCommentActionCreator =
  createAction<IDeleteFileCommentPayload>(DELETE_FILE_COMMENT_ACTIONS)
