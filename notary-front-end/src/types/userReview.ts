export enum ReviewStatus {
  OPEN = 'OPEN',
  APPROVED = 'APPROVED',
  CHANGE_REQUESTED = 'CHANGE_REQUESTED',
  REJECTED = 'REJECTED',
  RESOLVED = 'RESOLVED',
}

export interface IUserReview {
  id: string;
  status: ReviewStatus;
  createdById: string;
  userId: string;
  details: Record<string, any>;
}
