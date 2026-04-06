export { FileComment } from './ui/FileComment'
export {
  setCommentsActionCreator,
  fileCommentsSidebarReducer,
  setDeletedCommentIdActionCreator,
  clearEditingComment,
} from './model/file-comments-sidebar-reducer'
export {
  sendFileCommentActionCreator,
  getCommentsActionCreator,
  deleteCommentActionCreator,
  updateCommentActionCreator} from './lib/action-creator'
export { watchFileCommentsSaga } from './model/file-comments-sidebar-saga'
