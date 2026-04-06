import { FC, useEffect, useState } from 'react'
import { type Node, FileType } from '@disk/files'
import { useFileIcon } from 'shared/hooks/use-file-icon'
import { useNavigate } from 'react-router'
import { downloadNodes } from 'shared/lib/download-nodes.tsx'
import './preview-styles.scss'

interface IFileInfoSidebarPreviewProps {
  preview: string | undefined
  node: Node
}

export const FileInfoSidebarPreview: FC<IFileInfoSidebarPreviewProps> = ({
  node,
  preview,
}) => {
  const navigate = useNavigate()

  const NodeIcon = useFileIcon(
    node.extension ?? '',
    node.type === FileType.Folder,
    node.type === FileType.Folder,
  )

  const [isPreviewError, setIsPreviewError] = useState(false)
  const handleImgError = () => {
    setIsPreviewError(true)
  }
  useEffect(() => {
    if (preview === undefined) {
      setIsPreviewError(true)
    }
  }, [preview])

  const onHandleClick = () => {
    if (node.type === FileType.Folder) {
      navigate(`/${node.fileid}?dir=${encodeURIComponent(node.path)}`)
    } else {
      downloadNodes(node.dirname, [node])
    }
  }

  return (
    <div className='file-info-sidebar-preview' onClick={onHandleClick}>
      {node.type === FileType.Folder || isPreviewError ? (
        <NodeIcon width={102} height={102} />
      ) : (
        <img
          alt={node.basename}
          className='files-list__row-icon-preview-image'
          loading='lazy'
          src={preview}
          onError={handleImgError}
        />
      )}
    </div>
  )
}
