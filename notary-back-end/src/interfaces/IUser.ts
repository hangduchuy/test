export interface IInvoiceUserQuerySQL {
  select?: string;
  count?: string;
  query?: string;
  filterCompany?: string;
  hasBalance?: string;
  order?: string;
  notaryJoinAppointment?: string;
  take?: string;
  skip?: string;
  filterId?: string;
}

export interface IEmailUserAuth {
  token: string;
  url: string;
  id?: string;
  username?: string;
}
