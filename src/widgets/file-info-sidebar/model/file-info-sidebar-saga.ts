import { AxiosError } from 'axios'
import {
  type SagaGenerator,
  put,
  takeEvery,
} from 'typed-redux-saga'
import { fork, join } from 'redux-saga/effects'
import { type Node } from '@disk/files'
import { getFileInfo } from 'shared/api/get-file-info'
import { FileActivityData } from 'types/sidebar'
import { clearEditingComment } from 'features/file-info-sidebar-comments/model/file-comments-sidebar-reducer'
import { getFileActivity } from '../api/get-file-activity'

import { GET_FILE_INFO_ACTIONS } from '../lib/action-types'
import { IGetFileInfoActionCreator } from '../lib/action-creator'
import {
  setIsLoadingActionCreator,
  setSidebarDataActionCreator,
  clearSidebarDataActionCreator,
} from './file-info-sidebar-reducer'

export function* handleGetFileInfo(
  action: IGetFileInfoActionCreator,
): SagaGenerator<void> {
  yield* put(clearEditingComment())
  yield* put(setIsLoadingActionCreator(true))
  try {
    const mainFileInfoTask = yield fork(getFileInfo, action.payload.path)
    const fileActivitiesTask = yield fork(getFileActivity, action.payload.id)

    const [nodeInfo, fileActivities]: [Node, FileActivityData[]] = yield join([
      mainFileInfoTask,
      fileActivitiesTask,
    ])
   
    yield* put(
      setSidebarDataActionCreator({
        node: nodeInfo,
        activity: fileActivities,
      }),
    )
  } catch (error) {
    if (error instanceof AxiosError) {
      yield* put(setIsLoadingActionCreator(false))
      yield* put(clearSidebarDataActionCreator)
      console.error(error)
    }
  }
}

export function* watchGetFileInfoSaga() {
  yield* takeEvery(GET_FILE_INFO_ACTIONS, handleGetFileInfo)
}
