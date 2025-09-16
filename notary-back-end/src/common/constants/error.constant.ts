export enum Database {
  'DUPLICATE_VALUE' = '23505',
}
export enum UserRatingException {
  DO_NOT_RATE_YOUR_LEFT = 'You do not rate yourself',
  PERMISSION_DENIED = 'Permission denied!',
  ALREADY_RATE = 'You have already rated',
  CAN_FIND_RATED_USER = 'Can not find rated user',
  CAN_NOT_FIND_APPOINTMENT = 'Can not find current appointment',
  CAN_NOT_RATE = 'When the appointment has not yet been completed, you cannot rate',
  FAILED = 'Failed',
  CLIENT_ONLY_CAN_RATE_NOTARY = 'The notary is the only user that you can rate!',
  NOTARY_ONLY_CAN_RATE_CLIENT = 'The client is the only user that you can rate!',
  RATING_ERROR = 'The rating process failed due to an error',
  CURRENT_USER_NOT_BELONG_TO_THE_ASSIGNMENT = 'This assignment is not made to the current user',
  ADMIN_CANNOT_RATE = 'Admin cannot use this feature',
}
export enum UserFavoriteException {
  CAN_NOT_FAVORITE_YOUR_SELF = 'You can not favorite yourself',
  CAN_NOT_CANCEL_FAVORITE_YOUR_SELF = 'You can not cancel favorite yourself',
  ALREADY_FAVORS = 'You have added this partner to your favorite list  already',
  FAILED = 'Failed',
}
