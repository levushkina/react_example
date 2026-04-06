import { describe, it, expect, vi } from 'vitest'
import type { Node } from '@disk/files'
import { FileActivityData } from 'types/sidebar'
import {
  createdAndChangesTheFile,
  datetimeCreatedTheFile,
  parseDate,
  datetimeLastChangesTheFile,
  getOwnerTheFile,
  getLastUserWhoChangedTheFile,
} from './get-file-properties'

vi.mock('shared/lib/intl', () => ({
  intlData: { locale: 'ru', messages: {} },
  intl: {
    formatMessage: ({ id }: { id: string }) => id,
  },
}))

describe('createdAndChangesTheFile', () => {
  it('returns null for empty array of file activities', () => {
    const fileActivities: FileActivityData[] = []
    expect(createdAndChangesTheFile(fileActivities)).toBeNull()
  })

  it('returns created file activity', () => {
    const fileActivities = [
      { type: 'file_created', datetime: '2022-01-01T00:00:00', user: 'user1' },
    ] as FileActivityData[]
    expect(createdAndChangesTheFile(fileActivities)).toEqual({
      created: { datetime: '2022-01-01T00:00:00', userId: 'user1' },
    })
  })

  it('returns last changed file activity', () => {
    const fileActivities = [
      { type: 'file_changed', datetime: '2022-01-01T00:00:00', user: 'user1' },
    ] as FileActivityData[]
    expect(createdAndChangesTheFile(fileActivities)).toEqual({
      lastChanged: { datetime: '2022-01-01T00:00:00', userId: 'user1' },
    })
  })

  it('returns both created and last changed file activities', () => {
    const fileActivities = [
      { type: 'file_created', datetime: '2022-01-01T00:00:00', user: 'user1' },
      { type: 'file_changed', datetime: '2022-01-01T01:00:00', user: 'user2' },
    ] as FileActivityData[]
    expect(createdAndChangesTheFile(fileActivities)).toEqual({
      created: { datetime: '2022-01-01T00:00:00', userId: 'user1' },
      lastChanged: { datetime: '2022-01-01T01:00:00', userId: 'user2' },
    })
  })

  it('returns last changed file activity with same datetime', () => {
    const fileActivities = [
      { type: 'file_changed', datetime: '2022-01-01T00:00:00', user: 'user1' },
      { type: 'file_changed', datetime: '2022-01-01T00:00:00', user: 'user2' },
    ] as FileActivityData[]
    expect(createdAndChangesTheFile(fileActivities)).toEqual({
      lastChanged: { datetime: '2022-01-01T00:00:00', userId: 'user2' },
    })
  })

  it('returns last changed file activity with different datetime', () => {
    const fileActivities: FileActivityData[] = [
      { type: 'file_changed', datetime: '2022-01-01T00:00:00', user: 'user1' },
      { type: 'file_changed', datetime: '2022-01-01T01:00:00', user: 'user2' },
    ] as FileActivityData[]
    expect(createdAndChangesTheFile(fileActivities)).toEqual({
      lastChanged: { datetime: '2022-01-01T01:00:00', userId: 'user2' },
    })
  })
})

describe('datetimeCreatedTheFile', () => {
  it('returns parsed date when createdAndChanges has created property', () => {
    const fileActivities = [
      { type: 'file_created', datetime: '2022-01-01T00:00:00', user: 'user1' },
    ] as FileActivityData[]
    const node = { attributes: {} } as unknown as Node
    const createdAndChanges = {
      created: { datetime: '2022-01-01T00:00:00', userId: 'user1' },
      lastChanged: { datetime: '2022-01-01T01:00:00', userId: 'user2' },
    }
    const result = datetimeCreatedTheFile(node, fileActivities)
    expect(result).toBe(parseDate(createdAndChanges.created.datetime))
  })
  it('returns parsed date when node.attributes.getcreated is present', () => {
    const fileActivities = [] as FileActivityData[]
    const node: Node = {
      attributes: { getcreated: '2022-01-01T00:00:00' },
    } as unknown as Node
    const result = datetimeCreatedTheFile(node, fileActivities)
    expect(result).toBe(parseDate(node.attributes.getcreated as string))
  })
  it('returns null when both createdAndChanges and node.attributes.getcreated are absent', () => {
    const fileActivities = [] as FileActivityData[]
    const node: Node = { attributes: {} } as unknown as Node
    const result = datetimeCreatedTheFile(node, fileActivities)
    expect(result).toBeNull()
  })
  it('returns null when fileActivities is an empty array', () => {
    const fileActivities = [] as FileActivityData[]
    const node: Node = { attributes: {} } as unknown as Node
    const result = datetimeCreatedTheFile(node, fileActivities)
    expect(result).toBeNull()
  })
})

describe('datetimeLastChangesTheFile', () => {
  it('returns null when fileActivities is empty', () => {
    const node = { attributes: {} } as unknown as Node
    const fileActivities: FileActivityData[] = [] as FileActivityData[]
    expect(datetimeLastChangesTheFile(node, fileActivities)).toBeNull()
  })
  it('returns the datetime of the only activity', () => {
    const node = { attributes: {} } as unknown as Node
    const fileActivities = [
      { type: 'file_created', datetime: '2022-01-01T00:00:00' },
    ] as FileActivityData[]
    expect(datetimeLastChangesTheFile(node, fileActivities)).toBe(
      '01 января 2022 г., 00:00',
    )
  })
  it('returns the datetime of the latest activity', () => {
    const node = { attributes: {} } as unknown as Node
    const fileActivities = [
      { type: 'file_created', datetime: '2022-01-01T00:00:00' },
      { type: 'file_changed', datetime: '2022-01-01T01:00:00' },
    ] as FileActivityData[]
    expect(datetimeLastChangesTheFile(node, fileActivities)).toBe(
      '01 января 2022 г., 01:00',
    )
  })
  it('returns the datetime of the last activity when multiple activities have the same datetime', () => {
    const node = { attributes: {} } as unknown as Node
    const fileActivities = [
      { type: 'file_created', datetime: '2022-01-01T00:00:00' },
      { type: 'file_changed', datetime: '2022-01-01T00:00:00' },
    ] as FileActivityData[]
    expect(datetimeLastChangesTheFile(node, fileActivities)).toBe(
      '01 января 2022 г., 00:00',
    )
  })
  it('returns the later datetime when node.attributes.getcreated and node.attributes.getlastmodified are present', () => {
    const node = {
      attributes: {
        getcreated: '2022-01-01T00:00:00',
        getlastmodified: '2022-01-01T01:00:00',
      },
    } as unknown as Node
    const fileActivities = [
      { type: 'file_changed', datetime: '2022-01-01T00:00:00', user: 'user1' },
      { type: 'file_changed', datetime: '2022-01-01T01:00:00', user: 'user2' },
    ] as FileActivityData[]
    expect(datetimeLastChangesTheFile(node, fileActivities)).toBe(
      '01 января 2022 г., 01:00',
    )
  })
  it('returns null when node.attributes.getlastmodified is not present', () => {
    const node = {
      attributes: { getcreated: '2022-01-01T00:00:00' },
    } as unknown as Node
    const fileActivities = [] as FileActivityData[]
    expect(datetimeLastChangesTheFile(node, fileActivities)).toBe(null)
  })
  it('returns null when node.attributes.getcreated is not present', () => {
    const node = {
      attributes: { getlastmodified: '2022-01-01T00:00:00' },
    } as unknown as Node
    const fileActivities = [] as FileActivityData[]
    expect(datetimeLastChangesTheFile(node, fileActivities)).toBe(null)
  })
})

vi.mock('shared/lib', () => ({
  intl: {
    formatMessage: vi.fn(() => 'You'),
  },
}))

describe('getOwnerTheFile', () => {
  it('returns owner data when node has owner-id and owner-display-name attributes', () => {
    const node = {
      attributes: {
        'owner-id': '123',
        'owner-display-name': 'John Doe',
      },
    } as unknown as Node
    const result = getOwnerTheFile(node)
    expect(result).toBe('123')
  })
  it('returns owner data when node has owner-id attribute only', () => {
    const node = {
      attributes: {
        'owner-id': '123',
      },
    } as unknown as Node
    const result = getOwnerTheFile(node)
    expect(result).toBe('123')
  })
  it('returns owner data when node has owner property only', () => {
    const node = {
      owner: '123',
      attributes: { 'owner-id': '' },
    } as unknown as Node
    const result = getOwnerTheFile(node)
    expect(result).toBe('123')
  })
  it('returns undefined when node has neither owner-id nor owner property', () => {
    const node = { attributes: { 'owner-id': '' } } as unknown as Node
    const result = getOwnerTheFile(node)
    expect(result).toBeUndefined()
  })
})

describe('getLastUserWhoChangedTheFile', () => {
  it('returns user data when node has who_changed and lastmodifier-id attributes', () => {
    const node = {
      who_changed_id: 'John Doe',
      attributes: {
        'lastmodifier-id': 'user123',
      },
    } as unknown as Node
    const fileActivities = [] as FileActivityData[]
    const result = getLastUserWhoChangedTheFile(node, fileActivities)
    expect(result).toBe('John Doe')
  })
  it('returns user data when node has who_changed_id and lastmodifier-id attributes', () => {
    const node = {
      who_changed_id: 'user123',
      attributes: {
        'lastmodifier-display-name': 'Jane Doe',
        'lastmodifier-id': 'user456',
      },
    } as unknown as Node
    const fileActivities = [] as FileActivityData[]
    const result = getLastUserWhoChangedTheFile(node, fileActivities)
    expect(result).toBe('user123')
  })
  it('returns undefined when node does not have who_changed_id or lastmodifier-id attributes', () => {
    const node = {
      attributes: {
        'lastmodifier-display-name': 'user789',
      },
    } as unknown as Node
    const fileActivities = [] as FileActivityData[]
    const result = getLastUserWhoChangedTheFile(node, fileActivities)
    expect(result).toBeUndefined()
  })
  it('returns user data when createdAndChangesTheFile returns a valid lastChanged or created object', () => {
    const node = { attributes: {} } as unknown as Node
    const fileActivities = [
      {
        type: 'file_changed',
        datetime: '2022-01-01T00:00:00',
        user: 'user123',
      },
    ] as FileActivityData[]
    const result = getLastUserWhoChangedTheFile(node, fileActivities)
    expect(result).toBe('user123')
  })
  it('returns undefined when createdAndChangesTheFile returns null', () => {
    const node = { attributes: {} } as unknown as Node
    const fileActivities = [] as FileActivityData[]
    const result = getLastUserWhoChangedTheFile(node, fileActivities)
    expect(result).toBeUndefined()
  })
})
