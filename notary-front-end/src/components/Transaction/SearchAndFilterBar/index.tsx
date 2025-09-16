import React from 'react';
import type { ILocation } from 'types/location';

import Filter from './Filter';

const SearchAndFilterBar: React.FC<{ locations?: ILocation[] }> = ({ locations }) => (
  <div className='flex w-full flex-col items-center sm:flex-row'>
    <Filter locations={locations} />
  </div>
);

export default React.memo(SearchAndFilterBar);
