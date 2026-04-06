import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import type { File, Folder } from '@disk/files'
import {
  SidebarPart,
  IFileInfoSidebarReducer,
  FileActivityData,
  ActivityUserDate,
} from 'types/sidebar'
import { closeSidebarActionCreator } from 'shared/lib/sidebar/action-creator'

interface SidebarData {
  node: File | Folder
  activity: FileActivityData[]
  created?: ActivityUserDate
  lastModified?: ActivityUserDate
  filePreview: string | undefined
}

export const initialState: IFileInfoSidebarReducer = {
  isLoading: false,
  node: undefined,
  activity: [],
  created: undefined,
  lastModified: undefined,
  activePart: SidebarPart.MAIN,
  filePreview: undefined,
}

const fileInfoSidebarReducerSlice = createSlice({
  name: 'fileInfoSidebarReducer',
  initialState,
  reducers: {
    setIsLoadingActionCreator: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload
    },
    setSidebarDataActionCreator: (
      state,
      action: PayloadAction<SidebarData>,
    ) => {
      state.node = action.payload.node
      state.activity = action.payload.activity
      state.created = action.payload.created
      state.lastModified = action.payload.lastModified
      state.filePreview = action.payload.filePreview
      state.isLoading = false
    },
    clearSidebarDataActionCreator: (state) => {
      state.node = undefined
      state.activity = []
      state.isLoading = false
      state.created = undefined
      state.lastModified = undefined
      state.filePreview = undefined
    },
    setActivePartActionCreator: (state, action: PayloadAction<SidebarPart>) => {
      state.activePart = action.payload
    },
  },
  extraReducers: (builder) => {
    builder.addCase(closeSidebarActionCreator, (state) => {
      state.node = undefined
      state.activity = []
      state.isLoading = false
      state.created = undefined
      state.lastModified = undefined
      state.filePreview = undefined
    })
  },
})

export const {
  setIsLoadingActionCreator,
  setSidebarDataActionCreator,
  clearSidebarDataActionCreator,
  setActivePartActionCreator,
} = fileInfoSidebarReducerSlice.actions
export const { reducer: fileInfoSidebarReducer } = fileInfoSidebarReducerSlice
