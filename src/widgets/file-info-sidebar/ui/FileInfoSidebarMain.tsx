import { FC, useMemo, useRef } from 'react'
import { FormattedMessage } from 'react-intl'
import { type Node, FileType, formatFileSize } from '@disk/files'
import { useFileIcon } from 'shared/hooks/use-file-icon'
import { Skeleton } from '@expressms/smartapp-ui'
import { splitDisplayName } from 'shared/lib/split-display-name'
import { FileActions } from 'entities/file-actions'
import { IFileInfoSidebarReducer } from 'types/sidebar'
import { useContextMenu } from 'shared/hooks/context-menu/use-context-menu'
import { FileInfoSidebarPreview } from './FileInfoSidebarPreview'
import { FileInfoSidebarInformation } from './FileInfoSidebarInformation'
import './styles.scss'

interface IFileInfoSidebarMainProps {
  node: Node
  sidebarData: IFileInfoSidebarReducer
}

export const FileInfoSidebarMain: FC<IFileInfoSidebarMainProps> = ({
  node,
  sidebarData,
}) => {
  const NodeIcon = useFileIcon(
    node.extension ?? '',
    node.type === FileType.Folder,
  )

  const { contextMenuState, openContextMenu, closeContextMenu } =
    useContextMenu()

  const fileSize = useMemo(() => {
    const size = Number(node.size) || 0
    const { text, value } = formatFileSize(size, true)
    return (
      <FormattedMessage
        id={`[files size] {size} ${text}`}
        values={{ size: value }}
      />
    )
  }, [node.size])

  const sidebarRef = useRef<HTMLDivElement>(null)
  return (
    <div className='file-info-sidebar' ref={sidebarRef}>
      <div className='file-info-sidebar__header'>
        <div className='file-info-sidebar__file-name'>
          <div className='file-info-sidebar__header-icon'>
            <NodeIcon width={24} height={24} />
          </div>
          <div className='file-info-sidebar__header-name'>
            <span className='file-info-sidebar__header-basename'>
              {node.extension
                ? `${splitDisplayName(node.basename).name}.`
                : node.basename}
            </span>
            {node.extension && (
              <span className='file-info-sidebar__header-ext'>
                {splitDisplayName(node.basename).extension}
              </span>
            )}
          </div>
        </div>
        <FileActions
          node={node}
          className='file-info-sidebar__actions'
          excludedById={['info']}
          isNeedCheckMounted={false}
          contextMenuState={contextMenuState}
          openContextMenu={openContextMenu}
          onClose={closeContextMenu}
        />
      </div>
      <div className='file-info-sidebar__content scrollable-hiddable'>
        <div className='file-info-sidebar__section'>
          {sidebarData.isLoading ? (
            <Skeleton
              containerRef={sidebarRef}
              height={160}
              borderRadius={10}
              baseColor={'var(--color-bg-secondary)'}
            />
          ) : (
            <FileInfoSidebarPreview
              preview={sidebarData.filePreview}
              node={node}
            />
          )}
          <div className='file-info-sidebar__file-info'>
            {node.type === FileType.Folder ? (
              <FormattedMessage id={'[node type] folder'} />
            ) : (
              node.attributes['getcontenttype-display']
            )}
            <span className='file-info-sidebar__info-separator' />
            <span>{fileSize}</span>
          </div>
        </div>
        <div className='file-info-sidebar__section file-info-sidebar__section--info'>
          <div className='file-info-sidebar__section-title'>
            <FormattedMessage id={'[file info sidebar] info title'} />
          </div>
          <FileInfoSidebarInformation
            isLoading={sidebarData.isLoading}
            created={sidebarData.created}
            lastModified={sidebarData.lastModified}
          />
        </div>
      </div>
    </div>
  )
}
