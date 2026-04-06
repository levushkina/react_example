import { describe, it } from 'vitest'
import { testSaga } from 'redux-saga-test-plan'
import { createMockTask } from '@redux-saga/testing-utils'
import type { File, Folder } from '@disk/files'
import { getFileInfo } from 'shared/api/get-file-info'
import { clearEditingComment } from 'features/file-info-sidebar-comments/model/file-comments-sidebar-reducer'
import { handleGetFileInfo } from './file-info-sidebar-saga'
import { IGetFileInfoActionCreator } from '../lib/action-creator'
import {
  setIsLoadingActionCreator,
  setSidebarDataActionCreator,
} from './file-info-sidebar-reducer'
import { getFileActivity } from '../api/get-file-activity'

describe('handleGetFileInfo', () => {
  it('successful retrieval of file info and activities', () => {
    const action: IGetFileInfoActionCreator = {
      type: 'GET_FILE_INFO_ACTIONS',
      payload: {
        id: 123,
        path: 'path',
      },
    }
    const nodeInfo = createMockTask() as unknown as File | Folder
    const fileActivities = createMockTask()

    return testSaga(handleGetFileInfo, action)
      .next()
      .put(clearEditingComment())
      .next()
      .put(setIsLoadingActionCreator(true))
      .next()
      .fork(getFileInfo, action.payload.path)
      .next(nodeInfo)
      .fork(getFileActivity, action.payload.id)
      .next(fileActivities)
      .join([nodeInfo, fileActivities])
      .next([nodeInfo, fileActivities])
      .put(
        setSidebarDataActionCreator({
          node: nodeInfo,
          activity: fileActivities,
        }),
      )
      .next()
      .isDone()
  })
})
