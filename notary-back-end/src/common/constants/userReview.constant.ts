export enum ReviewStatusEnum {
  OPEN = 'OPEN', // ready to review
  APPROVED = 'APPROVED', // approved application mean that user should have status active
  CHANGE_REQUESTED = 'CHANGE_REQUESTED',
  REJECTED = 'REJECTED',
}

export function getSectionTitle(sectionKey: string): string {
  return (
    {
      generalInformation: 'General information',
      contactInformation: 'Contact information',
      availability: 'Availability',
      payment: 'Payment information',
      notaryCommissions: 'Commissions',
      bondAndInsurance: 'Bonds and Insurances',
    }[sectionKey] || 'General information'
  );
}
