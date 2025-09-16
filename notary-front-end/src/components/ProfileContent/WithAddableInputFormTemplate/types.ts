import type { ReactElement } from 'react';
import type { InputProps } from 'types/profile';

export interface IInputInfo {
  formInitValues: Record<string, unknown>;
  formInputsComponents: ReactElement<any>[];
}

export interface ISideFieldInfo {
  sideFieldsTotalSize: number;
  sideFieldsComponents: ReactElement<any>[];
}

export interface INewInitialFieldsProps {
  labelProps?: string[];
  sizes?: number[];
  draggable?: boolean;
  inputProps: InputProps[];
  allowAddMore?: boolean;
  allowAddMoreTemplate?: InputProps;
  schemaTemplate?: Record<string, any>;
  isContact?: boolean;
  // prop for addable input
  complexSchemaConverter?: (fullSchemaObject: Record<string, any>, id: string) => Record<string, any>;
  schemaExtra?: Record<string, any>;
  sectionTitle?: string;
  required?: boolean;
}
