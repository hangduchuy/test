import { gql } from '@apollo/client';

export const CREATE_PAYMENT = gql`
  mutation createPaymentEntity($doc: PaymentInput!) {
    createPaymentEntity(doc: $doc) {
      id
      method
      reference
      amount
    }
  }
`;

export const UPDATE_PAYMENT = gql`
  mutation updatePaymentEntity($updatedDoc: PaymentInput!, $filter: PaymentInput!) {
    updatePaymentEntity(updatedDoc: $updatedDoc, filter: $filter) {
      id
      method
      reference
      amount
    }
  }
`;

export const DELETE_PAYMENT = gql`
  mutation deletePaymentEntity($id: String!) {
    deletePaymentEntity(id: $id) {
      message
    }
  }
`;
