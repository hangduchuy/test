export interface IInvoiceCompanyQuerySQL {
  select?: string;
  count?: string;
  hasBalance?: string;
  order?: string;
  companyJoinAppointment?: string;
  take?: string;
  skip?: string;
  filterId?: string;
}
