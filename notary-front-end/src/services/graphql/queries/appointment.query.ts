import { gql } from '@apollo/client';
import { spreadFragment } from 'utils/graphql';

import APPOINTMENTS_FRAGMENT from '../fragments/appointments';
import SIMPLE_APPOINTMENTS_FRAGMENT from '../fragments/appointments/appointment';
import { commonFileFields, fullNameFields } from '../fragments/commonFields';
import CONTACTS_FRAGMENT from '../fragments/contacts';
import META_FRAGMENT from '../fragments/meta';
import ASSIGNED_SIGNATORIES_FRAGMENT from '../fragments/user/signatory';
import USER_FOR_RATING_FRAGMENT from '../fragments/user/userForRating';

export const GET_APPOINTMENTS = gql`
  query findAppointmentEntity(
    $pagination: PageOptionsDto
    $id: String
    $status: String
    $query: String
    $state: String
    $order: AppointmentSortFields
    $priorityId: String
    $fromDate: DateTime
    $toDate: DateTime
    $locationIds: [String!]
    $onlyMine: Boolean
  ) {
    findAppointmentEntity(
      pagination: $pagination
      id: $id
      status: $status
      query: $query
      state: $state
      order: $order
      priorityId: $priorityId
      fromDate: $fromDate
      toDate: $toDate
      locationIds: $locationIds
      onlyMine: $onlyMine
    ) {
      data {
        id
        createdAt
        status
        type
        date
        address
        duration
        description
        documentStatus
        assignedSignatories {
          id
          firstName
          lastName
        }
        price {
          id
          notaryInPersonOffer
          systemInPersonFee
        }
        notary {
          id
          firstName
          lastName
        }
        transaction {
          id
          reference
          clientFee
          createdBy {
            company {
              id
              name
            }
            id
            firstName
            lastName
          }
          assignedAppointmentSignatories {
            id
            firstName
            lastName
          }
        }
      }
      meta {
        page
        take
        itemCount
        pageCount
        hasPreviousPage
        hasNextPage
      }
    }
  }
`;
// export const GET_APPOINTMENTS = gql`
//   query findAppointmentEntity(
//     $pagination: PageOptionsDto
//     $id: String
//     $status: String
//     $query: String
//     $state: String
//     $order: AppointmentSortFields
//     $priorityId: String
//     $fromDate: DateTime
//     $toDate: DateTime
//     $locationIds: [String!]
//     $onlyMine: Boolean
//   ) {
//     findAppointmentEntity(
//       pagination: $pagination
//       id: $id
//       status: $status
//       query: $query
//       state: $state
//       order: $order
//       priorityId: $priorityId
//       fromDate: $fromDate
//       toDate: $toDate
//       locationIds: $locationIds
//       onlyMine: $onlyMine
//     ) {
//       data {
//         id
//         createdAt
//         updatedAt
//         deletedAt
//         status
//         type
//         date
//         address
//         duration
//         distance
//         description
//         documentStatus
//         autoGenShippingLabel
//         shippingOptions
//         autoAssignStatus
//         assignedSignatories {
//           id
//           deletedAt
//           email
//           role
//           status
//           firstName
//           lastName
//         }
//         assignments {
//           id

//           deletedAt
//           status
//           price {
//             id
//             deletedAt
//             notaryInPersonOffer
//             notaryRONOffer
//             systemInPersonFee
//             systemRONFee
//             notaryFeePercentage
//           }
//         }
//         price {
//           id
//           deletedAt
//           notaryInPersonOffer
//           notaryRONOffer
//           systemInPersonFee
//           systemRONFee
//           notaryFeePercentage
//         }
//         notary {
//           id
//           deletedAt
//           email
//           role
//           status
//           firstName
//           lastName
//           availabilityTimezone
//           address1
//           address2
//           city
//           zip
//           state
//           paymentDetail
//           isVerified
//           docShippingAddress
//           paymentAddress
//           coordinate
//           companyRole
//           rating
//         }
//         transaction {
//           id
//           createdAt
//           updatedAt
//           deletedAt
//           reference
//           description
//           status
//           isPaid
//           requiredScanDoc
//           returnShippingAddress
//           returnShippingNumber
//           returnShippingAccount
//           clientFee
//           notaryGet
//           appointmentCount
//           createdBy {
//             company {
//               id
//               name
//               address
//             }
//             id
//             firstName
//             lastName
//           }
//           assignedAppointmentSignatories {
//             id
//             firstName
//             lastName
//           }
//         }
//       }
//       meta {
//         page
//         take
//         itemCount
//         pageCount
//         hasPreviousPage
//         hasNextPage
//       }
//     }
//   }
// `;
// export const GET_APPOINTMENTS = gql`
//   query findAppointmentEntity(
//     $pagination: PageOptionsDto
//     $id: String
//     $status: String
//     $query: String
//     $state: String
//     $order: AppointmentSortFields
//     $priorityId: String
//     $fromDate: DateTime
//     $toDate: DateTime
//     $locationIds: [String!]
//     $onlyMine: Boolean
//   ) {
//     findAppointmentEntity(
//       pagination: $pagination
//       id: $id
//       status: $status
//       query: $query
//       state: $state
//       order: $order
//       priorityId: $priorityId
//       fromDate: $fromDate
//       toDate: $toDate
//       locationIds: $locationIds
//       onlyMine: $onlyMine
//     ) {
//       data {
//         id
//         createdAt
//         updatedAt
//         deletedAt
//         status
//         type
//         date
//         address
//         duration
//         distance
//         description
//         documentStatus
//         autoGenShippingLabel
//         shippingOptions
//         autoAssignStatus
//         assignedSignatories {
//           id
//           deletedAt
//           email
//           role
//           status
//           firstName
//           lastName
//         }
//         assignments {
//           id

//           deletedAt
//           status
//           price {
//             id
//             deletedAt
//             notaryInPersonOffer
//             notaryRONOffer
//             systemInPersonFee
//             systemRONFee
//             notaryFeePercentage
//           }
//         }
//         price {
//           id
//           deletedAt
//           notaryInPersonOffer
//           notaryRONOffer
//           systemInPersonFee
//           systemRONFee
//           notaryFeePercentage
//         }
//         notary {
//           id
//           deletedAt
//           email
//           role
//           status
//           firstName
//           lastName
//           availabilityTimezone
//           address1
//           address2
//           city
//           zip
//           state
//           paymentDetail
//           isVerified
//           docShippingAddress
//           paymentAddress
//           coordinate
//           companyRole
//           rating
//         }
//         transaction {
//           id
//           createdAt
//           updatedAt
//           deletedAt
//           reference
//           description
//           status
//           isPaid
//           requiredScanDoc
//           returnShippingAddress
//           returnShippingNumber
//           returnShippingAccount
//           clientFee
//           notaryGet
//           appointmentCount
//           createdBy {
//             company {
//               id
//               name
//               address
//             }
//             id
//             firstName
//             lastName
//           }
//           assignedAppointmentSignatories {
//             id
//             firstName
//             lastName
//           }
//         }
//       }
//       meta {
//         page
//         take
//         itemCount
//         pageCount
//         hasPreviousPage
//         hasNextPage
//       }
//     }
//   }
// `;

// export const GET_APPOINTMENTS = gql`
//   ${APPOINTMENTS_FRAGMENT}
//   ${CONTACTS_FRAGMENT}
//   ${META_FRAGMENT}
//   ${ASSIGNED_SIGNATORIES_FRAGMENT}
//   query findAppointmentEntity(
//     $pagination: PageOptionsDto
//     $id: String
//     $status: String
//     $query: String
//     $state: String
//     $order: AppointmentSortFields
//     $priorityId: String
//     $fromDate: DateTime
//     $toDate: DateTime
//     $locationIds: [String!]
//     $onlyMine: Boolean
//   ) {
//     findAppointmentEntity(
//       pagination: $pagination
//       id: $id
//       status: $status
//       query: $query
//       state: $state
//       order: $order
//       priorityId: $priorityId
//       fromDate: $fromDate
//       toDate: $toDate
//       locationIds: $locationIds
//       onlyMine: $onlyMine
//     ) {
//       data {
//         ${spreadFragment(APPOINTMENTS_FRAGMENT)}
//         distance
//         files {
//           ${commonFileFields}
//         }
//         transaction {
//           reference
//           requiredScanDoc
//           id
//           transactionType {
//             id
//           }
//           createdBy {
//             id
//             ${fullNameFields}
//             avatar {
//               id
//               thumbnailPipeFrom
//             }
//             company {
//               name
//             }
//           }
//           assigners {
//             id
//             ${fullNameFields}
//             avatar {
//               id
//               thumbnailPipeFrom
//             }
//             company {
//               name
//             }
//           }
//           assignedAppointmentSignatories {
//             ${spreadFragment(ASSIGNED_SIGNATORIES_FRAGMENT)}
//           }
//         }
//       }
//       meta {
//         ${spreadFragment(META_FRAGMENT)}
//       }
//     }
//   }
// `;

const ACTIVE_APPOINTMENTS_FRAGMENT = gql`
  ${APPOINTMENTS_FRAGMENT}
  ${USER_FOR_RATING_FRAGMENT}
  ${CONTACTS_FRAGMENT}
  ${META_FRAGMENT}
  ${ASSIGNED_SIGNATORIES_FRAGMENT}
  fragment ActiveAppointmentsFragment on PaginateAppointment {
    data {
      ${spreadFragment(APPOINTMENTS_FRAGMENT)}
      distance
      documentStatus
      files {
        ${commonFileFields}
      }
      transaction {
        requiredScanDoc
        id
        transactionType {
          id
        }
        assigners {
          ${spreadFragment(USER_FOR_RATING_FRAGMENT)}
        }
        assignedAppointmentSignatories {
         ${spreadFragment(ASSIGNED_SIGNATORIES_FRAGMENT)}
        }
      }
      chatRoom {
        id
        unreadMessagesCount
      }
      scannedFiles {
        id
        name
      }
      uploadedFiles {
        id
        name
      }
      labelFiles {
        id
        name
      }
    }
    meta {
      ${spreadFragment(META_FRAGMENT)}
    }
  }
`;

export const GET_APPOINTMENTS_FOR_NOTARY = gql`
  ${ACTIVE_APPOINTMENTS_FRAGMENT}
  query findAppointmentEntity(
    $pagination: PageOptionsDto
    $status: String
    $documentStatus: String
    $query: String
    $state: String
    $order: AppointmentSortFields
    $priorityId: String
    $fromDate: DateTime
    $toDate: DateTime
    $assignmentStatus: String
  ) {
    findAppointmentEntity: findAppointmentEntityWithDistance(
      status: $status
      documentStatus: $documentStatus
      query: $query
      state: $state
      order: $order
      priorityId: $priorityId
      fromDate: $fromDate
      toDate: $toDate
      pagination: $pagination
      assignmentStatus: $assignmentStatus
    ) {
      ${spreadFragment(ACTIVE_APPOINTMENTS_FRAGMENT)}
    }
  }
`;

export const GET_APPOINTMENT = gql`
  ${SIMPLE_APPOINTMENTS_FRAGMENT}
  query findOneAppointmentEntity( 
    $id: String
    $status: String
    $state: String
    $order: AppointmentSortFields
    $priorityId: String
    $fromDate: DateTime
    $toDate: DateTime
    $locationIds: [String!]
    $onlyMine: Boolean
  ){
    findOneAppointmentEntity( 
      id: $id
      status: $status
      state: $state
      order: $order
      priorityId: $priorityId
      fromDate: $fromDate
      toDate: $toDate
      locationIds: $locationIds
      onlyMine: $onlyMine
    ){
      ${spreadFragment(SIMPLE_APPOINTMENTS_FRAGMENT)}
      distance
      files {
        ${commonFileFields}
      }
      transaction {
        reference
        requiredScanDoc
        id
        transactionType {
          id
        }
        createdBy {
          id
          ${fullNameFields}
          avatar {
            id
            thumbnailPipeFrom
          }
          company {
            name
          }
        }
        assigners {
          id
          ${fullNameFields}
          avatar {
            id
            thumbnailPipeFrom
          }
          company {
            name
          }
        }
        assignedAppointmentSignatories {
          ${spreadFragment(ASSIGNED_SIGNATORIES_FRAGMENT)}
        }
      }
  }
}
`;
// export const GET_OVERDUE_APPOINTMENTS_FOR_NOTARY = gql`
//   ${ACTIVE_APPOINTMENTS_FRAGMENT}
//   query findAppointmentEntity(
//     $pagination: PageOptionsDto
//     $id: String
//     $status: String
//     $query: String
//     $state: String
//     $order: AppointmentSortFields
//     $priorityId: String
//     $fromDate: DateTime
//     $toDate: DateTime
//   ) {
//     findOverdueAppointments: findAppointmentEntityWithDistance(
//       pagination: $pagination
//       id: $id
//       status: $status
//       query: $query
//       state: $state
//       order: $order
//       priorityId: $priorityId
//       fromDate: $fromDate
//       toDate: $toDate
// ) {
//       ${spreadFragment(ACTIVE_APPOINTMENTS_FRAGMENT)}
//     }
//   }
// `;
