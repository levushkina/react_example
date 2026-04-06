import { describe, it } from 'vitest'
import { advancedFetch } from 'shared/lib/request-service/advanced-fetch'
import { ResponseStatus } from 'shared/consts/shared'
import { ApiType } from 'types/api'
import { testSaga } from 'redux-saga-test-plan'
import { serverHost } from 'shared/lib/get-server-host'
import { deleteFileComment } from './delete-file-comment'

describe('deleteFileComment', () => {
  const mockNodeId = 123
  const mockCommentId = 456

  it('should return true when the API call is successful', () => {
    testSaga(deleteFileComment, {
      nodeId: mockNodeId,
      commentId: mockCommentId,
    })
      .next()
      .call(
        advancedFetch,
        {
          url: `${serverHost()}remote.php/dav/comments/files/${mockNodeId}/${mockCommentId}`,
          method: 'DELETE',
        },
        ApiType.Fetch,
      )
      .next({ status: ResponseStatus.OK })
      .returns(true)
      .next()
      .isDone()
  })

  it('should return true when the API call is fails', () => {
    testSaga(deleteFileComment, {
      nodeId: mockNodeId,
      commentId: mockCommentId,
    })
      .next()
      .call(
        advancedFetch,
        {
          url: `${serverHost()}remote.php/dav/comments/files/${mockNodeId}/${mockCommentId}`,
          method: 'DELETE',
        },
        ApiType.Fetch,
      )
      .next({ status: ResponseStatus.ERROR })
      .returns(false)
      .next()
      .isDone()
  })
})
