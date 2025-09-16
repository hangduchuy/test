import type { CSSProperties, ReactNode } from 'react';
import React, { useEffect } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { FormProvider } from 'react-hook-form';

export type IReactHookFormProps<T extends UseFormReturn<any, any, any> = UseFormReturn<any, any, any>> = {
  children: ReactNode;
  onSubmit: (data: T extends UseFormReturn<infer X, any, any> ? X : any) => void | Promise<void>;
  methods: T;
  className?: string;
  formProps?: React.DetailedHTMLProps<React.FormHTMLAttributes<HTMLFormElement>, HTMLFormElement>;
  formRef?: any;
  style?: CSSProperties;
};

function ReactHookForm<T extends UseFormReturn<any, any, any> = UseFormReturn<any, any, any>>({
  children,
  className,
  methods,
  onSubmit,
  formRef,
  formProps,
  style,
}: IReactHookFormProps<T>) {
  useEffect(() => {
    if (formRef) {
      formRef.current = {
        ...formRef.current,
        handleSubmit: methods.handleSubmit(onSubmit),
        resetForm: methods.reset,
      };
    }
  }, [formRef, methods, onSubmit]);

  return (

      <FormProvider {...methods}>
        <form
          {...formProps}
          ref={formRef}
          onSubmit={(e) => {
            e.preventDefault();
            methods.handleSubmit(onSubmit)(e);
          }}
          className={className}
          style={style}>
          {children}
        </form>
      </FormProvider>
  );
}

export default React.memo(ReactHookForm);
