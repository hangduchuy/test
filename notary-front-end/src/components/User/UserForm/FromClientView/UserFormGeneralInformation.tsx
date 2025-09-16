import InputFieldsGenerator from 'components/InputFieldsGenerator';
import type { DataFieldProps, InputProps } from 'components/InputFieldsGenerator/types';
import React from 'react';

const UserFormGeneralInformation: React.FC<{ inputProps?: InputProps[]; dataFields?: DataFieldProps[] }> = ({
  inputProps,
  dataFields,
}) => <InputFieldsGenerator formFields={inputProps} dataFields={dataFields} />;

export default React.memo(UserFormGeneralInformation);
