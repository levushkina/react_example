import { FC } from 'react'
import { Tooltip } from 'shared/ui/tooltip'
import { UserData } from 'types/sidebar'
import './info-styles.scss'

interface IFileInfoSidebarDateUserProps {
  userData: UserData | null
  date: string | null
}

export const FileInfoSidebarDateUser: FC<IFileInfoSidebarDateUserProps> = ({
  userData,
  date,
}) => (
  <Tooltip content={userData?.displayname.slice(0, 40)}>
    <div className='file-info-sidebar-info__date-user'>
      <span className='file-info-sidebar-info__date'>{date}</span>
      {userData?.displayname && (
        <>
          {', '}
          <span className='file-info-sidebar-info__user'>
            {userData.displayname}
          </span>
        </>
      )}
    </div>
  </Tooltip>
)
