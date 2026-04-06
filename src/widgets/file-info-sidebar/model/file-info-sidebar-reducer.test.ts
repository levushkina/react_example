import { describe, it, expect } from 'vitest'
import type { File } from '@disk/files'
import {
  IFileInfoSidebarReducer,
  FileActivityData,
  ActivityUserDate,
} from 'types/sidebar'
import { closeSidebarActionCreator } from 'shared/lib/sidebar/action-creator'
import {
  fileInfoSidebarReducer,
  setIsLoadingActionCreator,
  setSidebarDataActionCreator,
  clearSidebarDataActionCreator,
  initialState,
} from './file-info-sidebar-reducer'

describe('fileInfoSidebarReducer', () => {
  it('should return the initial state', () => {
    expect(fileInfoSidebarReducer(undefined, {})).toEqual(initialState)
  })

  it('should handle setIsLoadingActionCreator', () => {
    const action = setIsLoadingActionCreator(true)
    const expectedState = {
      ...initialState,
      isLoading: true,
    }
    expect(fileInfoSidebarReducer(initialState, action)).toEqual(expectedState)
  })

  it('should handle setSidebarDataActionCreator', () => {
    const action = setSidebarDataActionCreator({
      ...initialState,
      node: { id: 1 } as unknown as File,
      activity: [{ id: 2 } as unknown as FileActivityData],
      created: { id: 3 } as unknown as ActivityUserDate,
      lastModified: { id: 4 } as unknown as ActivityUserDate,
    })
    const expectedState = {
      ...initialState,
      node: { id: 1 },
      activity: [{ id: 2 }],
      created: { id: 3 },
      lastModified: { id: 4 },
    }
    expect(fileInfoSidebarReducer(initialState, action)).toEqual(expectedState)
  })

  it('should handle clearSidebarDataActionCreator', () => {
    const initState: IFileInfoSidebarReducer = {
      ...initialState,
      node: { id: 1 } as unknown as File,
      activity: [{ id: 2 } as unknown as FileActivityData],
      created: { id: 3 } as unknown as ActivityUserDate,
      lastModified: { id: 4 } as unknown as ActivityUserDate,
    }
    const action = clearSidebarDataActionCreator()
    expect(fileInfoSidebarReducer(initState, action)).toEqual(initialState)
  })
  it('should handle clearSidebarDataActionCreator', () => {
    const initState: IFileInfoSidebarReducer = {
      ...initialState,
      node: { id: 1 } as unknown as File,
      activity: [{ id: 2 } as unknown as FileActivityData],
      created: { id: 3 } as unknown as ActivityUserDate,
      lastModified: { id: 4 } as unknown as ActivityUserDate,
    }

    const action = { type: closeSidebarActionCreator }
    expect(fileInfoSidebarReducer(initState, action)).toEqual(initialState)
  })
})
