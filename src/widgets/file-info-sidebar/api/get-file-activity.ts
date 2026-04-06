import { call, SagaGenerator } from 'typed-redux-saga'
import { advancedFetch } from 'shared/lib/request-service/advanced-fetch'
import { serverHost } from 'shared/lib/get-server-host'
import { ResponseStatus } from 'shared/consts/shared'
import { ApiType } from 'types/api'
import { FetchResult } from 'shared/lib/request-service/types'
import { FileActivityData } from 'types/sidebar'

interface FileActivityResponse {
  ocs?: {
    data?: FileActivityData[]
  }
}

export function* getFileActivity(
  id: number,
): SagaGenerator<FileActivityData[]> {
  try {
    const res: FetchResult<FileActivityResponse> = yield* call(
      advancedFetch<FileActivityResponse>,
      {
        url: `${serverHost()}some_url/activity/filter`,
        params: {
          format: 'json',
          object_type: 'files',
          object_id: id,
        },
      },
      ApiType.Fetch,
    )
    if (res.status === ResponseStatus.OK && res.result.ocs?.data) {
      return res.result.ocs.data
    }

    return []
  } catch (error) {
    console.error(error)
    throw new Error('getFileActivity error')
  }
}
