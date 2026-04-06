import { describe, it, vi, afterEach } from 'vitest'
import { expectSaga } from 'redux-saga-test-plan'
import { call } from 'typed-redux-saga'
import { serverHost } from 'shared/lib/get-server-host'
import { advancedFetch } from 'shared/lib/request-service/advanced-fetch'
import { ResponseStatus } from 'shared/consts/shared'
import { Comment } from 'types/comments'
import { ApiType } from 'types/api'
import { createNewComment } from './create-new-comment'

vi.mock('shared/lib/request-service/advanced-fetch', () => ({
  advancedFetch: vi.fn(),
}))
const mockedAdvancedFetch = vi.mocked(advancedFetch)

afterEach(() => {
  vi.clearAllMocks()
})

describe('createNewComment', () => {
  it('should return a comment when the API call is successful', async () => {
    const mockComment = { id: 1, message: 'Test comment' } as Comment
    const data = {
      nodeId: 111,
      username: 'username',
      userId: 'user-id',
      comment: 'Test comment',
    }

    mockedAdvancedFetch.mockResolvedValue({
      status: ResponseStatus.OK,
      result: mockComment,
    })
    await expectSaga(createNewComment, data)
      .provide([
        [
          call(
            advancedFetch,
            {
              url: `${serverHost()}remote.php/dav/comments/files/${data.nodeId}`,
              method: 'post',
              data: {
                actorDisplayName: data.username,
                actorId: data.userId,
                actorType: 'users',
                creationDateTime: new Date().toUTCString(),
                message: data.comment,
                objectType: 'files',
                verb: 'comment',
              },
            },
            ApiType.Fetch,
          ),
          {},
        ],
      ])
      .returns(mockComment)
      .run()
  })
  it('should throw an error when the API call fails', async () => {
    const data = {
      nodeId: 111,
      username: 'username',
      userId: 'user-id',
      comment: 'Test comment',
    }

    mockedAdvancedFetch.mockResolvedValue({
      status: ResponseStatus.OK,
      result: new Error('createNewComment error'),
    })
    await expectSaga(createNewComment, data)
      .provide([
        [
          call(
            advancedFetch,
            {
              url: `${serverHost()}remote.php/dav/comments/files/${data.nodeId}`,
              method: 'post',
              data: {
                actorDisplayName: data.username,
                actorId: data.userId,
                actorType: 'users',
                creationDateTime: new Date().toUTCString(),
                message: data.comment,
                objectType: 'files',
                verb: 'comment',
              },
            },
            ApiType.Fetch,
          ),
          {},
        ],
      ])
      .returns(new Error('createNewComment error'))
      .run()
  })
})
