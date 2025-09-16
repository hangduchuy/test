import { all, call, fork, put, takeEvery } from 'redux-saga/effects';
import SearchService from 'services/api/search.service';
import type { ICommonCallbackPayload } from 'types/common';
// import SearchSelectors from './search.selectors';
import { getErrorMessage } from 'utils';

import type { StandardAction } from '../types';
import SearchAction from './search.actions';
import type { SearchScopeEnum } from './types';

const { FETCH_SEARCH_SUGGESTION } = SearchAction.TYPES;

// placeholder for update search saga
function* fetchSearchSuggestion(
  action: StandardAction<{ searchInput: string; entities?: SearchScopeEnum[]; callback?: ICommonCallbackPayload }>,
): Generator<any, any, any> {
  const { payload } = action;
  if (payload) {
    try {
      // const { transactionSearch } = yield select(SearchSelectors.selectSearch);

      const result =
        payload.searchInput?.length > 0
          ? yield call(SearchService.fetchSearch, payload.searchInput, payload.entities)
          : {};
      yield put(SearchAction.fetchSearchSuggestionSuccess(result?.data || [], payload.searchInput));
      payload.callback?.callbackOnSuccess?.();
    } catch (error) {
      // notification.error({
      //   message: error,
      // });
      const errorMessage = getErrorMessage(error);
      payload.callback?.callbackOnFailure?.(errorMessage);
      yield put(SearchAction.fetchSearchSuggestionError(errorMessage));
    }
  }
}

function* watchFetchSearchSuggestion() {
  yield takeEvery(FETCH_SEARCH_SUGGESTION.START, fetchSearchSuggestion);
}

export default function* rootSaga(): Generator {
  yield all([fork(watchFetchSearchSuggestion)]);
}
