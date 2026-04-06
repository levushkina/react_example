import { describe, it, beforeEach, afterEach, vi } from 'vitest'
import { testSaga } from 'redux-saga-test-plan'
import { advancedFetch } from 'shared/lib/request-service/advanced-fetch'
import { ResponseStatus } from 'shared/consts/shared'
import { ApiType } from 'types/api'
import { setCommentsReadMarker } from './set-comment-read-marker'

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  vi.clearAllMocks()
})

describe('setCommentsReadMarker', () => {
  const mockDate = new Date('2025-01-01T10:00:00Z').toLocaleString('en-US', {
    timeZone: 'UTC',
  })
  it('should return true when the API call is successful', () => {
    vi.useFakeTimers()
    vi.setSystemTime(mockDate)

    const mockId = 123
    const data =
      `<?xml version="1.0"?>\n` +
      `              <d:propertyupdate\n` +
      `                xmlns:d="DAV:"\n` +
      `                xmlns:oc="http://disk-cloud.org/ns">\n` +
      `              <d:set>\n` +
      `              <d:prop>\n` +
      `                <oc:readMarker>${new Date().toUTCString()}</oc:readMarker>\n` +
      `              </d:prop>\n` +
      `              </d:set>\n` +
      `              </d:propertyupdate>`
    const reauestData = {
      requestOptions: {
        method: 'PROPPATCH',
        data,
      },
    }
    testSaga(setCommentsReadMarker, mockId)
      .next()
      .call(
        advancedFetch,
        {
          url: `comments/files/${mockId}`,
          method: 'PROPATCH',
          data: reauestData,
        },
        ApiType.WebDav,
      )
      .next({ status: ResponseStatus.OK })
      .returns(true)
      .next()
      .isDone()
  })

  it('should return false when the API call fails', () => {
    vi.useFakeTimers()
    vi.setSystemTime(mockDate)

    const mockId = 123
    const data =
      `<?xml version="1.0"?>\n` +
      `              <d:propertyupdate\n` +
      `                xmlns:d="DAV:"\n` +
      `                xmlns:oc="http://disk-cloud.org/ns">\n` +
      `              <d:set>\n` +
      `              <d:prop>\n` +
      `                <oc:readMarker>${new Date().toUTCString()}</oc:readMarker>\n` +
      `              </d:prop>\n` +
      `              </d:set>\n` +
      `              </d:propertyupdate>`
    const reauestData = {
      requestOptions: {
        method: 'PROPPATCH',
        data,
      },
    }
    testSaga(setCommentsReadMarker, mockId)
      .next()
      .call(
        advancedFetch,
        {
          url: `comments/files/${mockId}`,
          method: 'PROPATCH',
          data: reauestData,
        },
        ApiType.WebDav,
      )
      .next({ status: ResponseStatus.ERROR })
      .returns(false)
      .next()
      .isDone()
  })
})
