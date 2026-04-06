import { call, SagaGenerator } from 'typed-redux-saga'
import { advancedFetch } from 'shared/lib/request-service/advanced-fetch'
import { ApiType } from 'types/api'
import { DAVResult } from 'webdav'
import { ResponseStatus } from 'shared/consts/shared'

export function* setCommentsReadMarker(id: number): SagaGenerator<boolean> {
  try {
    const res = yield* call(
      advancedFetch<DAVResult>,
      {
        url: `comments/files/${id}`,
        method: 'PROPATCH',
        data: {
          requestOptions: {
            method: 'PROPPATCH',
            data: `<?xml version="1.0"?>
              <d:propertyupdate
                xmlns:d="DAV:"
                xmlns:oc="http://disk-cloud.org/ns">
              <d:set>
              <d:prop>
                <oc:readMarker>${new Date().toUTCString()}</oc:readMarker>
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
    return false
  }
}
