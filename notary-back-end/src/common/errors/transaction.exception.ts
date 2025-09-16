export enum TransactionException {
  MUST_BELONG_TO_A_LOCATION = 'Transaction must belong to 1 location',
  USER_IS_NOT_IN_CHARGE = 'User is not in charge this transaction',
  CAN_NOT_UPDATE_PRICE = 'Update transaction price unsuccessfully',
  ONLY_CLIENT_MANAGE_TRANSACTION = 'Only client can manage transaction',
  GET_ERROR = 'Error occurred during getting transactions',
  GET_ONE_ERROR = 'Error occurred during getting transaction',
  PERMISSION_DENIED = 'Permission denied',
  NOT_FOUND = "Transaction's not found",
}
