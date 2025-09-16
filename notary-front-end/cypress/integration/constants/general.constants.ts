export const LOGIN_ROUTE = `${Cypress.env('REACT_APP_BACKEND_URL')}/api/auth/login`;
export const SIGNUP_ROUTE = `${Cypress.env('REACT_APP_BACKEND_URL')}/api/auth/signup`;
export const INVITE_ROUTE = `${Cypress.env('REACT_APP_BACKEND_URL')}/api/auth/invite`;
export const GRAPHQL_ROUTE = `${Cypress.env('REACT_APP_BACKEND_URL')}/graphql`;

export const MOCK_FORM = {
  firstName: 'First',
  lastName: 'Last',
  email: 'email@email.com',
  phone: '012345678910',
  date: '2021-12-30T:06:00.000Z',
  time: '06:00',
  description: 'Mock Description',
  duration: 3600,
  // fileIds: [],
  // signatoryIds: 'mock_signatory_Ids',
  transaction: 'mock_Transaction_Id',
};

export const MOCK_ADDRESS = {
  address1: 'University of Alabama, 739 University Blvd E',
  address2: 'Washington DC',
  city: 'Tuscaloosa',
  state: 'Alabama',
  zip: '35401',
};

export const MOCK_LOCATION_FORM = {
  name: 'Location A',
  number: '+1 332 423 4324',
  ...MOCK_ADDRESS,
};

export const MOCK_FEDEX_ACCOUNT_NO = {
  fedExAccountNumber: '0123456789',
};

export const MOCK_SERVICE_TYPE = {
  name: 'Service Type Name',
  description: 'Service Type Description',
  // defaultPriceInput: {
  //   clientRONFee: 500,
  //   clientInPersonFee: 500,
  //   notaryFeePercentage: 25,
  // },
  clientRONFee: 500,
  clientInPersonFee: 500,
  notaryFeePercentage: 25,
};

export const MOCK_TRANSACTION_TYPE = {
  name: 'Transaction Type Test',
  description: 'Transaction Type Description',
  // clientInPersonFee: 100,
  // clientRONFee: 90,
  notaryGetInPerson: 30,
  notaryGetRON: 20,
  durationInPerson: 5,
  durationRON: 5,
};

export const MOCK_USER_FORM_ADMIN_ROLE = {
  role: 'Admin',
  email: 'test@mail.com',
};
export const MOCK_USER_FORM_CLIENT_ROLE = {
  role: 'Client',
  email: 'test@mail.com',
  serviceTypes: 'Mortgage',
  company: 'Zigvy',
};
export const MOCK_USER_FORM_NOTARY_ROLE = {
  role: 'Notary',
  email: 'test@mail.com',
};
export const MOCK_NEW_SIGNATORY_SIGN_UP = {
  email: 'test123+456@gmail.com',
  firstName: 'Test',
  lastName: 'Sign up',
  password: '123456',
  rePassword: '123456',
};
export const MOCK_NEW_SIGNATORY_INVITE = {
  email: 'signatoryAccount@zigvy.com',
  phone: '+1 332 423 4324',
  firstName: 'Signatory',
  lastName: 'Zigvy',
};
