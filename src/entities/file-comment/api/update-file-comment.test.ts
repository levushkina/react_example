import { describe, it, vi, afterEach } from 'vitest'
import { expectSaga } from 'redux-saga-test-plan'
import { call } from 'typed-redux-saga'
import { advancedFetch } from 'shared/lib/request-service/advanced-fetch'
import { ResponseStatus } from 'shared/consts/shared'
import { ApiType } from 'types/api'
import { updateFileComment } from './update-file-comment'

vi.mock('shared/lib/request-service/advanced-fetch', () => ({
  advancedFetch: vi.fn(),
}))
const mockedAdvancedFetch = vi.mocked(advancedFetch)

afterEach(() => {
  vi.clearAllMocks()
})

describe('updateFileComment', () => {
  const data = { nodeId: 111, commentId: 222, comment: 'Test comment' }
  const requestData = `<?xml version="1.0"?>
    <d:propertyupdate xmlns:d="DAV:" xmlns:oc="http://disk-cloud.org/ns">
        <d:set>
            <d:prop>
                <oc:message>${data.comment}</oc:message>
            </d:prop>
        </d:set>
    </d:propertyupdate>`

  it('should return a comment when the API call is successful', async () => {
    mockedAdvancedFetch.mockResolvedValue({ status: ResponseStatus.OK })
    await expectSaga(updateFileComment, data)
      .provide([
        [
          call(
            advancedFetch,
            {
              url: `comments/files/${data.nodeId}/${data.commentId}`,
              method: 'PROPATCH',
              data: requestData,
            },
            ApiType.WebDav,
          ),
          {},
        ],
      ])
      .returns(true)
      .run()
  })

  it('should throw an error when the API call fails', async () => {
    mockedAdvancedFetch.mockResolvedValue({
      status: ResponseStatus.ERROR,
      result: new Error('createNewComment error'),
    })
    await expectSaga(updateFileComment, data)
      .provide([
        [
          call(
            advancedFetch,
            {
              url: `comments/files/${data.nodeId}/${data.commentId}`,
              method: 'PROPATCH',
              data: requestData,
            },
            ApiType.WebDav,
          ),
          {},
        ],
      ])
      .returns(false)
      .run()
  })
})
