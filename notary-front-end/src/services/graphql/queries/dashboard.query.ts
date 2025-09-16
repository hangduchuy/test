import { gql } from '@apollo/client';

const UserInput = `
  $isVerified: Boolean
  $role: RoleType
`;

const TransactionInput = `
  $withoutNotary: Boolean
`;

export const GET_DASHBOARD_DATA_FOR_ADMIN = gql`
  query getDashboardUser(${UserInput}, ${TransactionInput}) {
    findUserEntity(isVerified: $isVerified, role: $role) {
      meta {
        itemCount
      }
    }
    findTransactionEntity(withoutNotary: $withoutNotary) {
      meta {
        itemCount
      }
    }
  }
`;

export const GET_DASHBOARD_APPOINTMENT_COUNT_FOR_CLIENT = gql`
  query getDashboardAppointmentCountForClient($status: String) {
    findAppointmentEntity(status: $status) {
      meta {
        itemCount
      }
    }
  }
`;
