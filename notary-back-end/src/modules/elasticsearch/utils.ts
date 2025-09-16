import type { GeneralFunction } from '@interfaces/ICommon';
export abstract class ElasticSearchEntityFields {
  elsExtraFields: { key: string; type: string }[]; // written data & mapping

  elsIndex: string; // index name

  elsSuggestionField: string; // suggestion field

  elsFullTextSearchField: string; // full text search field

  elsExtraSuggestionFields?: { field: string; extract?: GeneralFunction }[];

  elsExtraFullTextSearchFields?: { field: string; extract?: GeneralFunction }[];
}
export const enum ElsErrorTypeResponse {
  INDEX_EXISTS = 'resource_already_exists_exception',
  INDEX_NOT_FOUND = 'index_not_found_exception',
}

export function combineSuggestionParts(
  suggestionValue: string,
  validRegex = /^.*[A-Za-z0-9*]+.*$/,
  minimumSinglePartLength = 3,
): { input: string; weight: number }[] {
  suggestionValue = suggestionValue.toLowerCase();
  const suggestionParts = suggestionValue
    .trim()
    .split(' ')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  if (suggestionParts.length === 1) {
    return [{ input: suggestionValue, weight: 1 }];
  }
  const acceptedSingleParts = suggestionParts.filter((s) => validRegex.test(s));
  if (acceptedSingleParts.length === 0) {
    return suggestionParts.length > 0 ? [{ input: suggestionValue, weight: 1 }] : [];
  }
  const ret: { input: string; weight: number }[] = [];
  let currentWeight = acceptedSingleParts.length === 1 ? 2 : acceptedSingleParts.length;
  suggestionParts.forEach((p, ind) => {
    if (validRegex.test(p) && ind < suggestionParts.length - 1) {
      ret.push({ weight: currentWeight--, input: suggestionParts.slice(ind).join(' ') });
    }
  });
  return [
    ...ret,
    ...acceptedSingleParts.filter((p) => p.length >= minimumSinglePartLength).map((p) => ({ weight: 1, input: p })),
  ];
}
export interface ISearchResultElement<T> {
  _index: string;
  _type: string;
  _id: string;
  _score?: number;
  _source?: T;
}
