import { call, SagaGenerator, select } from 'typed-redux-saga'
import { advancedFetch } from 'shared/lib/request-service/advanced-fetch'
import { serverHost } from 'shared/lib/get-server-host'
import { ResponseStatus } from 'shared/consts/shared'
import { ApiType } from 'types/api'
import { FetchResult } from 'shared/lib/request-service/types'
import { parseXML, getDirectoryFiles } from 'shared/lib/xml/parse-xml'
import { Comment } from 'types/comments'
import { getUserName } from 'shared/store/auth/auth-selector'
import { DEFAULT_LIST_LIMIT } from '../consts/list-limit'

export function* getFileComments(
  id: number,
  offset = 0,
): SagaGenerator<Comment[]> {
  try {
    const username = yield* select(getUserName)

    const res: FetchResult<string> = yield* call(
      advancedFetch<string>,
      {
        url: `${serverHost()}remote.php/dav/comments/files/${id}`,
        method: 'REPORT',
        data: `<?xml version="1.0"?>
        <oc:filter-comments
          xmlns:d="DAV:"
          xmlns:oc="http://disk-cloud.org/ns"
          xmlns:disk="http://disk.nxt/ns"
          xmlns:ocs="http://disk-services.org/ns">
          <oc:limit>${DEFAULT_LIST_LIMIT}</oc:limit>
          <oc:offset>${offset}</oc:offset>
        </oc:filter-comments>`,
      },
      ApiType.Fetch,
    )
    if (res.status === ResponseStatus.OK && res.result) {
      const textResult = res.result
      try {
        const response = yield* call(parseXML, textResult)
        if (!response?.multistatus?.response) {
          return []
        }
        const stat = getDirectoryFiles({
          result: response,
          isDetailed: true,
          filenameType: 'id',
          userId: username,
        })
        return stat.map((item) => item.props as unknown as Comment)
      } catch (error) {
        console.error(error)
        return []
      }
    }
    return []
  } catch (error) {
    console.error(error)
    return []
  }
}
