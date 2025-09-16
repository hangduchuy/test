import { gql } from '@apollo/client';

export const UPDATE_USER_REVIEW = gql`
  mutation updateUserReviewEntity($updatedDoc: UserReviewInput!, $filter: UserReviewInput!) {
    updateUserReviewEntity(updatedDoc: $updatedDoc, filter: $filter) {
      id
    }
  }
`;

export const CREATE_OR_UPDATE_REVIEW = gql`
  mutation createUserReview($doc: UserReviewInput!) {
    createOrUpdateReview(reviewInput: $doc) {
      id
    }
  }
`;

export const CREATE_USER_REVIEW = gql`
  mutation createUserReviewEntity($doc: UserReviewInput!) {
    createUserReviewEntity(doc: $doc) {
      id
    }
  }
`;

export const DELETE_USER_REVIEW = gql`
  mutation deleteUserReviewEntity($id: String!) {
    deleteUserReviewEntity(id: $id) {
      message
    }
  }
`;

export const UPDATE_MANY_USER_REVIEWS = gql`
  mutation updateManyUserReviewEntity($updatedDoc: [UserReviewInput!]!, $filter: [UserReviewInput!]!) {
    updateManyUserReviewEntity(updatedDoc: $updatedDoc, filter: $filter){
      id
    }
  }
`;

export const CREATE_MANY_USER_REVIEWS = gql`
  mutation createManyUserReviewEntity($doc: [UserReviewInput!]!) {
    createManyUserReviewEntity(doc: $doc) {
      id
    }
  }
`;

export const DELETE_MANY_USER_REVIEWS = gql`
  mutation deleteManyUserReviewEntity($ids: [String!]!) {
    deleteManyUserReviewEntity(updatedDoc: $updatedDoc, filter: $filter)
  }
`;
