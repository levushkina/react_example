import { call, SagaGenerator } from 'typed-redux-saga'
import { advancedFetch } from 'shared/lib/request-service/advanced-fetch'
import { serverHost } from 'shared/lib/get-server-host'
import { ResponseStatus } from 'shared/consts/shared'
import { ApiType } from 'types/api'

interface IDeleteComment {
  nodeId: number
  commentId: number
}

export function* deleteFileComment({
  nodeId,
  commentId,
}: IDeleteComment): SagaGenerator<boolean> {
  try {
    const response = yield* call(
      advancedFetch,
      {
        url: `${serverHost()}remote.php/dav/comments/files/${nodeId}/${commentId}`,
        method: 'DELETE',
      },
      ApiType.Fetch,
    )
    return response.status === ResponseStatus.OK
  } catch (error) {
    console.error(error)
    throw new Error('deleteComment error')
  }
}
