/* eslint-disable complexity */
import type { UploadFile } from 'antd/lib/upload/interface';
import classnames from 'classnames';
import omit from 'lodash/omit';
import React, { useCallback, useEffect, useMemo } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { INPUT_TYPE, LABEL_TYPE } from 'types/input';

import AvatarInput from '../controlled/AvatarInput';
import {
  DataOuterContainerStyled,
  ExtraContainerStyled,
  InputContainerStyled,
  LabelStyled,
} from '../controlled/styled';
// eslint-disable-next-line import/no-cycle
import CheckboxGroup from './CheckboxGroup';
import CheckboxInput from './CheckboxInput';
import DatePickerInput from './DatePickerInput';
import ErrorMessage from './ErrorMessage';
import { convertCommaListToArray, filterFilesByAcceptedTypes } from './FileInput';
import FileInput from './FileInput';
import NumberInput from './NumberInput';
import RadioInput from './RadioInput';
import RangePickerInput from './RangePickerInput';
import SelectInput from './SelectInput';
import SelectInputAsync from './SelectInputAsync';
import SwitchInput from './SwitchInput';
import TextAreaInput from './TextAreaInput';
import TextEditor from './TextEditor';
import TextInput from './TextInput';
import TextOnly from './TextOnly';
import TimePickerInput from './TimePickerInput';
import TreeSelectInput from './TreeSelectInput';
import type { ICommonInputContainerProps, ICommonInputProps } from './types';

const CommonInput: React.FC<ICommonInputContainerProps> = ({
  type,
  label,
  labelType,
  className,
  name,
  extra,
  placeholder,
  disabled,
  inputOptions,
  inputSettings,
  value,
  defaultValue,
  onChange,
  style,
  onBlur,
  labelStyle,
  inputClassName,
  selectAsyncProps,
  checkboxGroupProps,
  onEnter,
  onKeyUp,
  addressSuggestionSubFields,
  addressSuggestion,
  step,
  min,
}) => {
  const reactHookFormContext = useFormContext();

  // make sure that if the "value" property in InputProps changes then we update the value in react-hook-form
  useEffect(() => {
    if (value !== undefined && reactHookFormContext) {
      reactHookFormContext.setValue(name, value);
    }
  }, [name, reactHookFormContext?.setValue, value]);

  const onInputChange = useCallback(
    (inputValue: any, ...rest: any) => {
      if (reactHookFormContext) {
        try {
          if (type === INPUT_TYPE.FILE) {
            const acceptedFileTypes: string[] = convertCommaListToArray(inputSettings?.accept || 'image/*, .pdf') || [];
            const qualifiedFiles = filterFilesByAcceptedTypes(acceptedFileTypes, (inputValue as UploadFile[]) || []);
            reactHookFormContext.setValue(name, qualifiedFiles);
          }
        } catch (err) {
          console.error('src/components/common/Input/new/index.tsx: ', err);
        }
      }

      onChange?.(inputValue, ...rest);
    },
    [inputSettings?.accept, name, onChange, reactHookFormContext, type],
  );

  const commonInputProps: ICommonInputProps = useMemo(
    () => ({
      name,
      inputSettings,
      disabled,
      placeholder,
      inputOptions,
      // doesn't really matter, it will be overwritten by react-hook-form field.value anyway
      value,
      defaultValue,
      type,
      onBlur,
      onChange: onInputChange,
      inputClassName,
      checkboxGroupProps,
      onEnter,
      onKeyUp,
      addressSuggestionSubFields,
      addressSuggestion,
      error: reactHookFormContext?.formState.errors[name]?.message?.toString(),
      setError: reactHookFormContext?.setError.bind(null, name),
      step,
      min,
    }),
    [
      name,
      inputSettings,
      disabled,
      placeholder,
      inputOptions,
      value,
      reactHookFormContext,
      defaultValue,
      type,
      onBlur,
      onInputChange,
      inputClassName,
      checkboxGroupProps,
      onEnter,
      onKeyUp,
      addressSuggestionSubFields,
      addressSuggestion,
      step,
      min,
    ],
  );

  const inputComponent = useMemo(() => {
    let BaseComponent: any;
    if (selectAsyncProps && type === INPUT_TYPE.SELECT) {
      BaseComponent = SelectInputAsync;
    } else {
      switch (type) {
        case INPUT_TYPE.EMAIL:
        case INPUT_TYPE.PASSWORD:
          BaseComponent = TextInput;
          break;

        case INPUT_TYPE.CHECKBOX:
          BaseComponent = CheckboxInput;
          break;

          // case INPUT_TYPE.CHECKBOX_GROUP:
          //   Component = CheckboxGroupInput
          break;

        case INPUT_TYPE.DATE_PICKER:
          BaseComponent = DatePickerInput;
          break;

        case INPUT_TYPE.TIME_PICKER:
          BaseComponent = TimePickerInput;
          break;

        case INPUT_TYPE.FILE:
          BaseComponent = FileInput;
          break;

        case INPUT_TYPE.NUMBER:
          BaseComponent = NumberInput;
          break;

        case INPUT_TYPE.RADIO:
          BaseComponent = RadioInput;
          break;

        case INPUT_TYPE.SELECT:
          BaseComponent = SelectInput;
          break;

        case INPUT_TYPE.TEXT_AREA:
          BaseComponent = TextAreaInput;
          break;

        case INPUT_TYPE.SWITCH:
          BaseComponent = SwitchInput;
          break;

        case INPUT_TYPE.RANGE_PICKER:
          BaseComponent = RangePickerInput;
          break;

        case INPUT_TYPE.AVATAR:
          BaseComponent = AvatarInput;
          break;

        case INPUT_TYPE.CHECKBOX_GROUP:
          BaseComponent = CheckboxGroup;
          break;

        case INPUT_TYPE.TEXT_ONLY:
          BaseComponent = TextOnly;
          break;

        case INPUT_TYPE.TREE_SELECT:
          BaseComponent = TreeSelectInput;
          break;

        case INPUT_TYPE.TEXT_EDITOR:
          BaseComponent = TextEditor;
          break;

        default:
          BaseComponent = TextInput;
      }
    }

    if (reactHookFormContext) {
      return (
        <Controller
          name={name}
          control={reactHookFormContext?.control}
          render={({ field }) => {
            const mergedOnChange = (values: any) => {
              commonInputProps.onChange?.(values);
              field.onChange(values);
            };

            const mergedOnBlur = (event: any) => {
              commonInputProps.onBlur?.(event);
              field.onBlur();
            };
            const fieldRest = omit(field, ['disabled']);

            return (
              <BaseComponent
                {...commonInputProps}
                {...fieldRest}
                selectAsyncProps={selectAsyncProps}
                onChange={mergedOnChange}
                onBlur={mergedOnBlur}
              />
            );
          }}
        />
      );
    }
    return <BaseComponent {...commonInputProps} selectAsyncProps={selectAsyncProps} />;
  }, [selectAsyncProps, reactHookFormContext, type, name, commonInputProps]);

  return (
    <div className={`${className} gx-flex-column`}>
      <DataOuterContainerStyled
        $labelType={labelType}
        style={{
          // maxWidth: 350,
          marginBottom: 12,
          ...(style || {}),
        }}
        className={classnames(`input-outer-container name-${name} flex-1`, {
          'items-center': labelType === LABEL_TYPE.right || labelType === LABEL_TYPE.left,
        })}>
        {label && (
          <LabelStyled
            style={{
              ...labelStyle,
              fontWeight: type === INPUT_TYPE.CHECKBOX ? 500 : 400,
              color: type === INPUT_TYPE.CHECKBOX ? '#2A3037' : undefined,
            }}
            $labelType={labelType}
            className={`label-container-${name} text-paragraph`}>
            <label htmlFor={name}>{label}</label>
          </LabelStyled>
        )}
        <InputContainerStyled
          style={{
            width: labelType === LABEL_TYPE.above || labelType === LABEL_TYPE.under || !labelType ? '100%' : undefined,
          }}
          className='input-field-container'>
          <React.Suspense fallback={null}>{inputComponent}</React.Suspense>
          {extra && <ExtraContainerStyled>{extra}</ExtraContainerStyled>}
        </InputContainerStyled>
      </DataOuterContainerStyled>
      <ErrorMessage name={name} />
    </div>
  );
};

export default React.memo(CommonInput);
