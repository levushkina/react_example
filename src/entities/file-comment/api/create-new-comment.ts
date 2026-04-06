import { call, SagaGenerator } from 'typed-redux-saga'
import { advancedFetch } from 'shared/lib/request-service/advanced-fetch'
import { serverHost } from 'shared/lib/get-server-host'
import { ResponseStatus } from 'shared/consts/shared'
import { ApiType } from 'types/api'
import { FetchResult } from 'shared/lib/request-service/types'
import { Comment } from 'types/comments'

interface CreateNewComment {
  nodeId: number
  username: string
  userId: string
  comment: string
}

export function* createNewComment({
  nodeId,
  username,
  userId,
  comment,
}: CreateNewComment): SagaGenerator<Comment | undefined> {
  try {
    const response: FetchResult<Comment> = yield* call(
      advancedFetch<Comment>,
      {
        url: `${serverHost()}remote.php/dav/comments/files/${nodeId}`,
        method: 'POST',
        data: {
          actorDisplayName: username,
          actorId: userId,
          actorType: 'users',
          creationDateTime: new Date().toUTCString(),
          message: comment,
          objectType: 'files',
          verb: 'comment',
        },
      },
      ApiType.Fetch,
    )
    if (response.status === ResponseStatus.OK) {
      return response.result
    }
    return undefined
  } catch (error) {
    console.error(error)
    throw new Error('createNewComment error')
  }
}
