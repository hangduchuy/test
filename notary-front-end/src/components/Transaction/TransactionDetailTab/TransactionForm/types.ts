import type { IAppointment, IDocument, IFile, ITransaction } from 'services/graphql/_generated_/hooks-types';
import type { ILocation } from 'types/location';

export type ICommonModalTransaction = Pick<ITransaction, 'id'>;

export type IDocumentModalTransaction = ICommonModalTransaction & {
  appointments?: (Pick<IAppointment, 'id' | 'date'> & {
    files?: Pick<IFile, 'id'>[];
  })[];
};

export type IAppointmentModalTransaction = ICommonModalTransaction & {
  documents?: (Pick<IDocument, 'subType'> & {
    files?: Pick<IFile, 'id' | 'name' | 'details'>[];
  })[];
};

export type IDocumentReturnTransaction = ICommonModalTransaction &
  Pick<ITransaction, 'returnShippingAddress'> & {
    location?: ILocation;
  };

export type IDocumentReturnLocationModalTransaction = ICommonModalTransaction &
  Pick<ITransaction, 'returnShippingAddress'> & {
    location?: ILocation;
  };
