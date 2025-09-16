import { gql } from '@apollo/client';

export const UPDATE_NOTIFICATION = gql`
  mutation updateNotification($receiver: String!, $id: String, $status: String!) {
    updateNotification(receiver: $receiver, id: $id, status: $status) {
      id
      receiver
      status
    }
  }
`;

export const DELETE_NOTIFICATION = gql`
  mutation deleteNotification($receiver: String!, $id: String) {
    deleteNotification(receiver: $receiver, id: $id)
  }
`;
