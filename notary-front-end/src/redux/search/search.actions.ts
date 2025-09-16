import type { ICommonCallbackPayload } from 'types/common';

import { actionStringGenerator, createPayloadAction } from '../helpers';
import type { StandardAction } from '../types';
import type { SearchScopeEnum } from './types';
// import { ISearchActionDispatchPayload } from './types';
export default class SearchAction {
  static TYPES = {
    // Async actions
    // -- Fetch search
    FETCH_SEARCH_SUGGESTION: actionStringGenerator('search', 'FETCH_SEARCH_SUGGESTION'),
  };

  // Upload search - placeholder => type: any
  static fetchSearchSuggestionStart = (
    searchInput: string,
    entities?: SearchScopeEnum[],
    callback?: ICommonCallbackPayload,
  ): StandardAction<{ searchInput: string; entities?: SearchScopeEnum[]; callback?: ICommonCallbackPayload }> =>
    createPayloadAction(SearchAction.TYPES.FETCH_SEARCH_SUGGESTION.START, { searchInput, entities, callback });

  static fetchSearchSuggestionSuccess = (data: string[], searchInput: string): StandardAction =>
    createPayloadAction(SearchAction.TYPES.FETCH_SEARCH_SUGGESTION.SUCCESS, { data, searchInput });

  static fetchSearchSuggestionError = (error?: string): StandardAction =>
    createPayloadAction(SearchAction.TYPES.FETCH_SEARCH_SUGGESTION.FAILURE, undefined, undefined, error);
}
