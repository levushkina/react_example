import { FC, useEffect, useRef, useMemo } from 'react'
import { useIntl } from 'react-intl'
import type { Node } from '@disk/files'
import { useAppDispatch, useAppSelector } from 'app/store/hooks'
import { EmptyContentPlaceholder } from 'shared/ui/empty-content-placeholder'
import { ReactComponent as EmptyIcon } from 'shared/assets/icons/sheet.svg'
import { selectSelectedNodesIds } from 'shared/store/selected-nodes/selected-nodes-selectors'
import { updateSidebarActionCreator } from 'shared/lib/sidebar/action-creator'
import { FileInfoSidebarComments } from 'widgets/file-info-sidebar-comments'
import { getCommentsActionCreator } from 'entities/file-comment'
import { SidebarPart } from 'types/sidebar'
import { RootState } from 'types/redux.types'
import { getFileInfoActionCreator } from '../lib/action-creator'
import { setActivePartActionCreator } from '../model/file-info-sidebar-reducer'
import './styles.scss'
import { FileInfoSidebarMain } from './FileInfoSidebarMain'

interface IFileInfoSidebarProps {
  node: Node
}

export const FileInfoSidebar: FC<IFileInfoSidebarProps> = ({ node }) => {
  const intl = useIntl()
  const dispatch = useAppDispatch()
  const sidebarData = useAppSelector(
    (store: RootState) => store.fileInfoSidebarReducer,
  )
  const selectedNodesIds = useAppSelector(selectSelectedNodesIds)
  const prevSelectedNodeId = useRef(sidebarData.node?.fileid).current
  useEffect(() => {
    if (
      selectedNodesIds.length &&
      selectedNodesIds.length === 1 &&
      prevSelectedNodeId !== selectedNodesIds[0]
    ) {
      dispatch(
        getFileInfoActionCreator({ path: node.path, id: node.fileid ?? 0 }),
      )
    }
  }, [node, selectedNodesIds, prevSelectedNodeId, dispatch])

  useEffect(() => {
    if (
      selectedNodesIds.length &&
      selectedNodesIds.length === 1 &&
      prevSelectedNodeId !== selectedNodesIds[0]
    ) {
      if (sidebarData.activePart === SidebarPart.COMMENTS) {
        dispatch(getCommentsActionCreator({ nodeId: node.fileid ?? 0 }))
      }
    }
  }, [
    node,
    selectedNodesIds,
    prevSelectedNodeId,
    sidebarData.activePart,
    dispatch,
  ])

  useEffect(() => {
    if (selectedNodesIds.length) {
      dispatch(updateSidebarActionCreator({ nodesIds: selectedNodesIds }))
    } else {
      dispatch(updateSidebarActionCreator({ nodesIds: [] }))
    }
  }, [selectedNodesIds, dispatch])

  const onCommentClick =() => {
    dispatch(setActivePartActionCreator(SidebarPart.COMMENTS))
  }

  const onBackClick = () => {
    dispatch(setActivePartActionCreator(SidebarPart.MAIN))
  }

  const SidebarPartComponent = useMemo(() => {
    if (sidebarData.activePart === SidebarPart.COMMENTS) {
      return <FileInfoSidebarComments node={node} onBackClickFn={onBackClick} />
    }
    return (
      <FileInfoSidebarMain
        node={node}
        sidebarData={sidebarData}
        onCommentClickFn={onCommentClick}
      />
    )
  }, [node, sidebarData, onBackClick, onCommentClick])

  return (
    <>
      {selectedNodesIds.length > 1 ? (
        <EmptyContentPlaceholder
          icon={<EmptyIcon />}
          title={intl.formatMessage(
            {
              id: '[file info sidebar] fiew item selected',
            },
            { count: selectedNodesIds.length },
          )}
        />
      ) : (
        SidebarPartComponent
      )}
    </>
  )
}
