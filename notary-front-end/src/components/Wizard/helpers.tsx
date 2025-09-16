/* eslint-disable no-param-reassign */
import CircularProgress from 'components/CircularProgress';
import Chevron from 'components/Icons/Chevron';
import type { TFunction } from 'i18next';
import type { ReactElement } from 'react';
import React from 'react';

import type { IComputedWizardStep, IWizardFormProps, IWizardStep } from './types';

export const cloneElementWithoutOverriding = <T extends Record<string, any>>(
  element: ReactElement,
  newProps: Partial<T>,
): ReactElement => {
  const existingProps = element.props;

  const filteredProps: Partial<T> = Object.keys(newProps).reduce((result: Partial<T>, key: string) => {
    if (!Object.hasOwn(existingProps, key)) {
      (result as any)[key] = newProps[key as keyof T];
    }
    return result;
  }, {});

  return React.cloneElement(element, filteredProps);
};

type GetComputedStepsInput<T extends IWizardFormProps> = {
  wizardSteps: IWizardStep<T>[];
  formProps: T;
  currentStep: number;
  isDataReady: boolean;
  titleIdPrefix?: string;
};

export const getComputedSteps = <T extends IWizardFormProps>(
  input: GetComputedStepsInput<T>,
  t: TFunction,
): IComputedWizardStep[] => {
  const { currentStep, isDataReady, wizardSteps, formProps, titleIdPrefix } = input;

  const result = wizardSteps.map((step, index: number) => {
    const Form = step.component;

    const isActiveStep = index === currentStep;
    const isNextStep = index > currentStep;
    let component: IComputedWizardStep['component'];

    if (isNextStep) {
      component = null; // No need to pre-render next components
    } else if (!isDataReady) {
      component = <CircularProgress />;
    } else {
      component = <Form {...formProps} isActive={isActiveStep} />;
    }

    const mainTitleId = wizardSteps[index]?.titleId;
    const titleId = titleIdPrefix ? `${titleIdPrefix}.${mainTitleId}` : mainTitleId;

    const computedStep: IComputedWizardStep = {
      title: t(titleId as any),
      component,
    };
    return computedStep;
  });

  return result;
};

export const getButtonLabel = (type: 'previous' | 'next' | 'done' | 'cancel'): React.ReactNode => {
  switch (type) {
    case 'previous':
      return (
        <>
          <span className='icon-in-button mr-1'>
            <Chevron color='white' direction='left' />
          </span>
          Previous
        </>
      );

    case 'next':
      return (
        <>
          Next
          <span className='icon-in-button ml-1'>
            <Chevron color='white' direction='right' />
          </span>
        </>
      );

    case 'done':
      return <>Done</>;

    case 'cancel':
      return <>Cancel</>;

    default:
      throw new Error('status not supported');
  }
};
