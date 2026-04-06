import { describe, it } from 'vitest'
import { testSaga, expectSaga } from 'redux-saga-test-plan'
import { call } from 'typed-redux-saga'
import { advancedFetch } from 'shared/lib/request-service/advanced-fetch'
import { ResponseStatus } from 'shared/consts/shared'
import { parseXML } from 'shared/lib/xml/parse-xml'
import { ApiType } from 'types/api'
import { serverHost } from 'shared/lib/get-server-host'
import { getUserName } from 'shared/store/auth/auth-selector'
import { getFileComments } from './get-file-comments'

describe('getFileComments', () => {
  const mockResponse = {
    status: ResponseStatus.OK,
    result: `<?xml version="1.0"?>
      <d:multistatus xmlns:d="DAV:" xmlns:s="http://sabredav.org/ns" xmlns:oc="http://disk-cloud.org/ns" xmlns:disk="http://disk.nxt/ns">
      <d:response>
        <d:href>/remote.php/dav/comments/files/143/4</d:href>
        <d:propstat>
        <d:prop>
          <oc:id>4</oc:id>
          <oc:parentId>0</oc:parentId>
          <oc:topmostParentId>0</oc:topmostParentId>
          <oc:childrenCount>0</oc:childrenCount>
          <oc:verb>comment</oc:verb>
          <oc:actorType>users</oc:actorType>
          <oc:actorId>admin</oc:actorId>
          <oc:creationDateTime>test date</oc:creationDateTime>
          <oc:latestChildDateTime/>
          <oc:objectType>files</oc:objectType>
          <oc:objectId>123</oc:objectId>
          <oc:message>test message</oc:message>
          <oc:actorDisplayName>admin</oc:actorDisplayName>
          <oc:isUnread>false</oc:isUnread>
          <oc:isUnreadByOthers>false</oc:isUnreadByOthers>
          <oc:mentions/>
          <oc:isChanged>false</oc:isChanged>
          <oc:lastChangedDateTime/>
          <oc:isDeleted>false</oc:isDeleted>
        </d:prop>
        <d:status>HTTP/1.1 200 OK</d:status>
        </d:propstat>
      </d:response>
      <d:response>
        <d:href>/remote.php/dav/comments/files/143/3</d:href>
      </d:response>
      </d:multistatus>`,
  }

  it('correct order and params', () => {
    const mockId = 123
    const data =
      '<?xml version="1.0"?>\n' +
      '        <oc:filter-comments\n' +
      '          xmlns:d="DAV:"\n' +
      '          xmlns:oc="http://disk-cloud.org/ns"\n' +
      '          xmlns:disk="http://disk.nxt/ns"\n' +
      '          xmlns:ocs="http://disk-services.org/ns">\n' +
      '          <oc:limit>20</oc:limit>\n' +
      '          <oc:offset>0</oc:offset>\n' +
      '        </oc:filter-comments>'
    testSaga(getFileComments, mockId)
      .next()
      .select(getUserName)
      .next({ username: 'test-username' })
      .call(
        advancedFetch,
        {
          url: `${serverHost()}remote.php/dav/comments/files/${mockId}`,
          method: 'REPORT',
          data,
        },
        ApiType.Fetch,
      )
      .next(mockResponse)
      .call(parseXML, mockResponse.result)
      .next()
      .finish()
      .isDone()
  })

  it('correct order and params if offset exist', () => {
    const mockId = 123
    const offset = 10
    const data =
      '<?xml version="1.0"?>\n' +
      '        <oc:filter-comments\n' +
      '          xmlns:d="DAV:"\n' +
      '          xmlns:oc="http://disk-cloud.org/ns"\n' +
      '          xmlns:disk="http://disk.nxt/ns"\n' +
      '          xmlns:ocs="http://disk-services.org/ns">\n' +
      '          <oc:limit>20</oc:limit>\n' +
      '          <oc:offset>10</oc:offset>\n' +
      '        </oc:filter-comments>'
    testSaga(getFileComments, mockId, offset)
      .next()
      .select(getUserName)
      .next({ username: 'test-username' })
      .call(
        advancedFetch,
        {
          url: `${serverHost()}remote.php/dav/comments/files/${mockId}`,
          method: 'REPORT',
          data,
        },
        ApiType.Fetch,
      )
      .next(mockResponse)
      .call(parseXML, mockResponse.result)
      .next()
      .finish()
      .isDone()
  })

  it('should return an empty array when response status is not OK or result is empty', async () =>
    expectSaga(getFileComments, 123)
      .provide([
        [
          call(
            advancedFetch,
            { url: '/test', method: 'report' },
            ApiType.Fetch,
          ),
          { status: ResponseStatus.ERROR },
        ],
      ])
      .returns([])
      .run())
})
