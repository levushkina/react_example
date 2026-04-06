import type { Node } from '@disk/files'
import dayjs from 'dayjs'
import { FileActivityData } from 'types/sidebar'
import 'dayjs/locale/ru'
import { intlData } from 'shared/lib/intl'

dayjs.locale(intlData.locale)

export const parseDate = (date: string) =>
  dayjs(date).format('DD MMMM YYYY г., HH:mm')

export const createdAndChangesTheFile = (fileActivities: FileActivityData[]) =>
  fileActivities.length
    ? fileActivities.reduce<{
        created?: { datetime: string; userId: string }
        lastChanged?: { datetime: string; userId: string }
      }>((acc, activity) => {
        if (activity.type === 'file_created') {
          acc.created = {
            datetime: activity.datetime,
            userId: activity.user,
          }
        } else if (activity.type === 'file_changed' && !acc.lastChanged) {
          acc.lastChanged = {
            datetime: activity.datetime,
            userId: activity.user,
          }
        } else if (
          activity.type === 'file_changed' &&
          acc.lastChanged?.datetime &&
          Date.parse(acc.lastChanged.datetime) <= Date.parse(activity.datetime)
        ) {
          acc.lastChanged.datetime = activity.datetime
          acc.lastChanged.userId = activity.user
        }
        return acc
      }, {})
    : null

export const datetimeCreatedTheFile = (
  node: Node,
  fileActivities: FileActivityData[],
) => {
  let result
  const createdAndChanges = createdAndChangesTheFile(fileActivities)
  if (createdAndChanges?.created?.datetime) {
    result = parseDate(createdAndChanges.created.datetime)
  } else if (node.attributes.getcreated) {
    result = parseDate(node.attributes.getcreated as string)
  } else {
    result = null
  }
  return result
}

export const datetimeLastChangesTheFile = (
  node: Node,
  fileActivities: FileActivityData[],
) => {
  let result: dayjs.Dayjs | string | null

  const lastFileChange = fileActivities.reduce<dayjs.Dayjs | null>(
    (acc, activity) => {
      const datetime = dayjs(activity.datetime)
      if (
        (activity.type === 'file_created' ||
          activity.type === 'file_changed') &&
        (!acc || acc.isBefore(datetime))
      ) {
        return datetime
      }

      return acc
    },
    null,
  )

  if (lastFileChange) {
    result = lastFileChange.format('DD MMMM YYYY г., HH:mm')
  } else if (node.attributes.getcreated && node.attributes.getlastmodified) {
    if (
      dayjs(node.attributes.getcreated as string).isAfter(
        dayjs(node.attributes.getlastmodified),
      )
    ) {
      result = parseDate(node.attributes.getcreated as string)
    } else {
      result = parseDate(node.attributes.getlastmodified)
    }
  } else result = null

  return result
}

export const getOwnerTheFile = (node: Node): string | undefined => {
  if (node.attributes['owner-id'] && node.attributes['owner-display-name']) {
    return node.attributes['owner-id']
  }
  if (node.attributes['owner-id'] || node.owner) {
    const ownerId = node.attributes['owner-id'].length
      ? node.attributes['owner-id']
      : (node.owner ?? '')
    return ownerId
  }
  return undefined
}

export const getLastUserWhoChangedTheFile = (
  node: Node,
  fileActivities: FileActivityData[],
): string | undefined => {
  const createdAndChanges = createdAndChangesTheFile(fileActivities)
  const lastUserIdWhoChangeTheFile =
    createdAndChanges?.lastChanged?.userId ?? createdAndChanges?.created?.userId
  if (node.who_changed_id || node.attributes['lastmodifier-id']) {
    return node.who_changed_id ?? node.attributes['lastmodifier-id']
  }
  return lastUserIdWhoChangeTheFile
}
