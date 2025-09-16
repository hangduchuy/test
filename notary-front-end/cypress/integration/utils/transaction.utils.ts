let transactionRef = '';
export function getTransRef(): string {
  return transactionRef;
}
export function refreshTransRef(): void {
  transactionRef = `TransactionRef#${new Date().getTime()}`;
}
