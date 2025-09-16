import { yupResolver } from '@hookform/resolvers/yup';
import InternalReactHookForm from 'components/common/ReactHookForm';
import isEqual from 'lodash/isEqual';
import omit from 'lodash/omit';
import type { ComponentProps } from 'react';
import React, { useCallback, useEffect, useRef } from 'react';
import type { FieldValues, UseFormProps } from 'react-hook-form';
import { useForm } from 'react-hook-form';
import type { InferType, ObjectSchema } from 'yup';

export function useYupForm<
  TFieldValues extends FieldValues = FieldValues,
  TContext = any,
  TTransformedValues extends FieldValues | undefined = undefined,
  YupSchema extends ObjectSchema<any> = any,
>(
  props?: UseFormProps<TFieldValues, TContext> & {
    schema?: YupSchema;
    defaultValues?: Partial<InferType<YupSchema>>;
    enableReinitialize?: boolean;
  },
) {
  const previousDefaultValues = useRef<any>(props?.defaultValues);
  const useFormProps = omit(props, ['enableReinitialize']);
  const methods = useForm<InferType<YupSchema>, TContext, TTransformedValues>({
    resolver: props?.schema ? yupResolver(props.schema) : undefined,
    mode: 'onBlur',
    ...useFormProps,
  });

  const ReactHookForm = useCallback(
    (rhfProps: Omit<ComponentProps<typeof InternalReactHookForm>, 'methods' | 'enableReinitialize'>) => {
      return (
        <InternalReactHookForm {...rhfProps} methods={methods}>
          {rhfProps.children}
        </InternalReactHookForm>
      );
    },
    [methods],
  );

  useEffect(() => {
    if (props?.enableReinitialize && !isEqual(previousDefaultValues.current, props?.defaultValues)) {
      previousDefaultValues.current = props?.defaultValues;
      methods.reset(props?.defaultValues);
    }
  }, [props?.enableReinitialize, props?.defaultValues, methods.reset]);

  return { ReactHookForm, methods };
}
