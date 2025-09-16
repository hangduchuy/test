import { AutoComplete, Input } from 'antd';
import { useQueryParamsAsKeyValuePair } from 'hooks/useQueryParams';
import debounce from 'lodash/debounce';
import React, { useMemo } from 'react';
import { useHistory } from 'react-router';
import { getNewQueryString } from 'utils';

import { SearchContainerStyled } from './styled';
import type { ISearchBarProps } from './types';

const SearchBar: React.FC<ISearchBarProps> = ({
  placeholder,
  onSearchConfirm,
  onSearchTyping,
  name,
  options,
  onChange,
  value,
}) => {
  const history = useHistory();
  const { location } = history;
  const queryObject = useQueryParamsAsKeyValuePair();

  const onSearchConfirmWrapper = (v: any, e) => {
    e.preventDefault();
    if (onSearchConfirm) onSearchConfirm(v);
    else {
      const newQuery = name ? getNewQueryString(history.location.search, { [name]: v, page: undefined }) : '';
      history.push({
        pathname: location.pathname,
        search: newQuery,
      });
    }
  };

  const debounceOnSearchTyping = useMemo(
    () =>
      debounce((v: any) => {
        if (onSearchTyping) onSearchTyping(v);
      }, 150),
    [],
  );

  const defaultValue = name ? queryObject?.[name] : undefined;
  return (
    <SearchContainerStyled>
      <AutoComplete
        value={value}
        onChange={onChange}
        defaultValue={defaultValue}
        onSelect={onSearchConfirmWrapper}
        onSearch={debounceOnSearchTyping}
        options={options}>
        <Input.Search
          size='large'
          placeholder={placeholder || 'Search...'}
          onSearch={onSearchConfirmWrapper}
          defaultValue={defaultValue}
        />
      </AutoComplete>
    </SearchContainerStyled>
  );
};
export default React.memo(SearchBar);
