import SearchBarSuggestion from 'components/common/SearchBarSuggestion';
import React from 'react';
import { SearchScopeEnum } from 'redux/search/types';
import type { GeneralFunction } from 'types/common';

const ClientSearchBar: React.FC<{ onSearch: GeneralFunction; ignoreURLParams?: boolean }> = ({
  onSearch,
  ignoreURLParams,
}) => <SearchBarSuggestion onSearch={onSearch} entities={[SearchScopeEnum.USER]} ignoreURLParams={ignoreURLParams} />;

export default ClientSearchBar;
