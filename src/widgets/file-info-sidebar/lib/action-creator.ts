import { createAction } from '@reduxjs/toolkit'
import type { Folder, File } from '@disk/files'
import { NEW_FILE_CREATED } from 'shared'
import { GET_FILE_INFO_ACTIONS } from './action-types'

export interface IGetFileInfoPayload {
  path: string
  id: number
}
export interface IGetFileInfoActionCreator {
  readonly type: typeof GET_FILE_INFO_ACTIONS
  payload: IGetFileInfoPayload
}

export const getFileInfoActionCreator = createAction<IGetFileInfoPayload>(
  GET_FILE_INFO_ACTIONS,
)

export interface IOpenSidebarAfterCreatingNodePayload {
  node: File | Folder
}
export interface IOpenSidebarAfterCreatingNodeActionCreator {
  readonly type: typeof NEW_FILE_CREATED
  payload: IOpenSidebarAfterCreatingNodePayload
}
