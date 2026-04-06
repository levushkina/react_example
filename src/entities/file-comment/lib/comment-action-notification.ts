import { intl } from 'shared/lib/intl'
import { NotificationTypes } from 'shared/consts/consts'

export const COMMENT_ACTION_NOTIFICATIONS = {
  updateError: {
    type: NotificationTypes.error,
    message: intl.formatMessage({
      id: '[file comment action] update error',
    }),
    hideDuration: 3000,
  },
  deleteError: {
    type: NotificationTypes.error,
    message: intl.formatMessage({
      id: '[file comment action] delete error',
    }),
    hideDuration: 3000,
  },
  deleteSuccess: {
    type: NotificationTypes.success,
    message: intl.formatMessage({
      id: '[file comment action] delete success',
    }),
    hideDuration: 3000,
  },
}
