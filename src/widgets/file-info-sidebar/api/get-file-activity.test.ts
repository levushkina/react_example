import { describe, it, vi } from 'vitest'
import { expectSaga } from 'redux-saga-test-plan'
import { call } from 'typed-redux-saga'
import { advancedFetch } from 'shared/lib/request-service/advanced-fetch'
import { ResponseStatus } from 'shared/consts/shared'
import { ApiType } from 'types/api'
import { FileActivityData } from 'types/sidebar'
import { getFileActivity } from './get-file-activity'

vi.mock('shared/lib/request-service/advanced-fetch', () => ({
  advancedFetch: vi.fn(),
}))

const mockedAdvancedFetch = vi.mocked(advancedFetch)

describe('getFileActivity', () => {
  it('successful API call with valid response', async () => {
    const id = 1
    const result = {
      ocs: {
        data: [{ id: 1, message: 'test' } as unknown as FileActivityData],
      },
    }

    mockedAdvancedFetch.mockResolvedValue({
      status: ResponseStatus.OK,
      result,
    })
    return expectSaga(getFileActivity, id)
      .provide([
        [
          call(advancedFetch, { url: '/test', method: 'get' }, ApiType.Fetch),
          {},
        ],
      ])
      .returns(result.ocs.data)
      .run()
  })
})
