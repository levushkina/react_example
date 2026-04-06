import { call, SagaGenerator } from 'typed-redux-saga'
import { advancedFetch } from 'shared/lib/request-service/advanced-fetch'
import { ResponseStatus } from 'shared/consts/shared'
import { ApiType } from 'types/api'
import { DAVResult } from 'webdav'

interface UpdateFileComment {
  nodeId: number
  commentId: number
  comment: string
}

export function* updateFileComment({
  nodeId,
  commentId,
  comment,
}: UpdateFileComment): SagaGenerator<boolean> {
  try {
    const res = yield* call(
      advancedFetch<DAVResult>,
      {
        url: `comments/files/${nodeId}/${commentId}`,
        method: 'PROPATCH',
        data: {
          requestOptions: {
            method: 'PROPPATCH',
            data: `<?xml version="1.0"?>
            <d:propertyupdate xmlns:d="DAV:" xmlns:oc="http://disk-cloud.org/ns">
                <d:set>
                    <d:prop>
                        <oc:message>${comment}</oc:message>
                    </d:prop>
                </d:set>
            </d:propertyupdate>`,
          },
        },
      },
      ApiType.WebDav,
    )

    return res.status === ResponseStatus.OK
  } catch (error) {
    console.error(error)
    throw new Error('updateFileComment error')
  }
}
