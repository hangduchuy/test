import type { UserState } from 'redux/user/types';
import UserSelectors from 'redux/user/user.selectors';
import { all, put, select, takeLatest } from 'redux-saga/effects';
import apolloClient from 'services/graphql/config';
import {
  DELETE_NOTIFICATION as DELETE_MUTATION,
  UPDATE_NOTIFICATION as UPDATE_MUTATION,
} from 'services/graphql/mutations/notifications';

import type { StandardAction } from '../types';
import NotificationAction from './notification.action';
import type { INotification } from './types';
import { NotificationStatus } from './types';

const { READ_NOTIFICATION, READ_ALL, DELETE_NOTIFICATION, DELETE_ALL } = NotificationAction.ACTION_TYPES;

// eslint-disable-next-line require-yield
function* readNotification(action: StandardAction<INotification>) {
  const { payload: notification } = action;
  yield put(NotificationAction.toggleNotification());

  let variables = {};
  if (notification) {
    variables = {
      id: notification.id,
      receiver: notification.receiver,
      status: NotificationStatus.READ,
    };
  } else {
    const userId: string = yield select(UserSelectors.getUserId);
    variables = {
      receiver: userId,
      status: NotificationStatus.READ,
    };
  }

  apolloClient
    .mutate({
      mutation: UPDATE_MUTATION,
      variables,
    })
    .catch((err) => {
      console.error(err);
    });
}

// eslint-disable-next-line require-yield
function* deleteNotification(action: StandardAction<INotification>) {
  const { payload: notification } = action;

  let variables;

  if (notification) {
    yield put(NotificationAction.toggleNotification());

    variables = {
      receiver: notification.receiver,
      id: notification.id,
    };
  } else {
    const user: UserState = yield select(UserSelectors.selectUser);

    variables = {
      receiver: user.id,
    };
  }

  apolloClient
    .mutate({
      mutation: DELETE_MUTATION,
      variables,
    })
    .catch((err) => {
      console.error(err);
    });
}

export default function* () {
  yield all([
    takeLatest([READ_NOTIFICATION, READ_ALL], readNotification),
    takeLatest([DELETE_NOTIFICATION, DELETE_ALL], deleteNotification),
  ]);
}
