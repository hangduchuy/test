export interface ITransactionTypesState {
  general?: {
    clientInPersonFee: string;
    clientRONFee: string;
    description: string;
    durationInPerson: string;
    durationRON: string;
    name: string;
    notaryGetInPerson: string;
    notaryGetRON: string;
  } | null;
  userSpecific?: {
    user: string[];
    priceInPerson: string[];
    priceRON: string[];
  } | null;
  companySpecific?: {
    company: string[];
    priceInPerson: string[];
    priceRON: string[];
  } | null;
}
