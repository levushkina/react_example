import { FC } from 'react'
import { useIntl } from 'react-intl'
import { InfoItem } from 'shared/ui/info-item'
import { ReactComponent as EditIcon } from 'shared/assets/icons/edit.svg'
import { ReactComponent as CreatedIcon } from 'shared/assets/icons/create.svg'
import { ActivityUserDate } from 'types/sidebar'
import { FileInfoSidebarDateUser } from './FileInfoSidebarDateUser'
import './info-styles.scss'

interface IFileInfoSidebarInformationProps {
  isLoading: boolean
  created?: ActivityUserDate
  lastModified?: ActivityUserDate
}

export const FileInfoSidebarInformation: FC<
  IFileInfoSidebarInformationProps
> = ({ isLoading, created, lastModified }) => {
  const intl = useIntl()

  return (
    <div className='file-info-sidebar-info'>
      <InfoItem
        title={intl.formatMessage({
          id: '[file info sidebar] info last modified',
        })}
        icon={EditIcon}
        isLoading={isLoading}
        withoutState
        styles={{
          padding: '8px 0',
        }}
        description={
          <FileInfoSidebarDateUser
            userData={lastModified?.user ?? null}
            date={lastModified?.datetime ?? null}
          />
        }
      />

      <InfoItem
        title={intl.formatMessage({
          id: '[file info sidebar] info created',
        })}
        icon={CreatedIcon}
        isLoading={isLoading}
        loaderWidth={200}
        withoutState
        styles={{
          padding: '8px 0',
        }}
        description={
          <FileInfoSidebarDateUser
            userData={created?.user ?? null}
            date={created?.datetime ?? null}
          />
        }
      />
    </div>
  )
}
