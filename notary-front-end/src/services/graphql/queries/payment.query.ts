import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import { baseFields } from '../fragments/commonFields';
import META_FRAGMENT from '../fragments/meta';

// export const findOneInvoiceEntity = gql`
//   query findOneInvoiceEntity($id: String) {
//     findOneInvoiceEntity(id: $id) {
//       id
//       invoiceId
//       paid
//       total
//       balance
//       createdAt
//       type
//       payments {
//         id
//       }
//       appointments {
//         id
//         transaction {
//           signatories
//         }
//         date
//         type
//         clientInPersonFee
//         clientRONFee
//         notaryGetInPerson
//         notaryGetRON
//         notary {
//           firstName
//           lastName
//         }
//         transaction {
//           id
//         }
//       }
//     }
//   }
// `;

export const GET_SINGLE_PAYMENT = gql`
  ${META_FRAGMENT}
  query findPaymentEntity($target: String) {
    findPaymentEntity(target: $target) {
      data {
        ${baseFields}
        method
        reference
        amount
        transaction {
          name
        }
        invoice {
          id
        }
      }
      meta {
        ${spreadFragment(META_FRAGMENT)}
      }
    }
  }
`;
