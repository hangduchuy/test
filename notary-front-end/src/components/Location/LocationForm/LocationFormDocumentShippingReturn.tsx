import type { InputProps } from 'components/InputFieldsGenerator/types';
import React from 'react';

import LocationFormBasic from './LocationFormBasic';

const LocationFormDocumentShippingReturn: React.FC<{ inputProps: InputProps[] }> = ({ inputProps }) => (
  <LocationFormBasic inputProps={inputProps} />
);

export default React.memo(LocationFormDocumentShippingReturn);
