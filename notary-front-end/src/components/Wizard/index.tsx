import { Steps } from 'antd';
import classnames from 'classnames';
import classNames from 'classnames';
import Chevron from 'components/Icons/Chevron';
import type { ReactNode } from 'react';
import React from 'react';

import DefaultPrimaryFooterSection from './DefaultPrimaryFooterSection';
import { cloneElementWithoutOverriding } from './helpers';
import type { IWizardFormProps, IWizardProps } from './types';
import WizardHeaderLogo from './WizardHeaderLogo';

const { Step } = Steps;

const ComposedFooter: React.FC<{
  primaryFooterSection: ReactNode;
  secondaryFooterSection: ReactNode;
  defaultPrimaryFooterSection: ReactNode;
  hasDefaultButtons: boolean;
}> = ({ defaultPrimaryFooterSection, secondaryFooterSection, primaryFooterSection, hasDefaultButtons }) => {
  return (
    <>
      <div className='primary-footer-section flex min-h-[40px] items-center justify-center'>
        {primaryFooterSection}
        <div
          className={classNames({
            hidden: !hasDefaultButtons || primaryFooterSection,
          })}>
          {defaultPrimaryFooterSection}
        </div>
      </div>
      {secondaryFooterSection && <div className='secondary-footer-section'>{secondaryFooterSection}</div>}
    </>
  );
};

const Wizard: React.FC<IWizardProps> = ({
  computedSteps,
  currentStep,
  customFooter,
  primaryFooterSection,
  secondaryFooterSection,
  defaultButtons,
  haveHeaderLogo = false,
  onlyShowFormContent = false,
  hideFinalStep = false,
  title,
  containerClassNames,
  formContainerClassNames,
}) => {
  const { onNext, onPrevious, onCancel, disableCancel, disablePrevious } = defaultButtons ?? {};
  const totalSteps = hideFinalStep ? computedSteps.length - 1 : computedSteps.length;

  const componentsWithWrapper = computedSteps.map((step, index) => {
    const { component } = step;
    const isActiveStep = index === currentStep;
    return (
      <div
        key={index}
        className={`${
          isActiveStep ? 'active form-container scrollbox fill-remaining-space bg-white ' : 'hidden'
        } ${formContainerClassNames}`}>
        {/* If a form has its own onClickNext, ignore defaultOnNext. This allows custom navigation buttons. */}
        {component &&
          cloneElementWithoutOverriding<IWizardFormProps>(component, {
            onClickNext: onNext,
          })}
      </div>
    );
  });

  const DEFAULT_PRIMARY_FOOTER_SECTION = (
    <DefaultPrimaryFooterSection
      onPrevious={onPrevious}
      onCancel={onCancel}
      disableCancel={disableCancel}
      disablePrevious={disablePrevious}
      currentStep={currentStep}
    />
  );

  const composedFooter = (
    <ComposedFooter
      defaultPrimaryFooterSection={DEFAULT_PRIMARY_FOOTER_SECTION}
      hasDefaultButtons={!!defaultButtons}
      primaryFooterSection={primaryFooterSection}
      secondaryFooterSection={secondaryFooterSection}
    />
  );

  const footerToUse = customFooter || composedFooter;
  const titles = computedSteps.map((step) => step.title);

  return (
    <div className={classnames('wizard-container', containerClassNames)}>
      {!onlyShowFormContent && haveHeaderLogo && <WizardHeaderLogo />}
      <div className='steps-content-wrapper fill-remaining-space'>
        {!onlyShowFormContent && (
          <div className='steps-header'>
            <h2 className='wizard-title'>{title}</h2>
            {totalSteps > 0 && (
              <div style={{ margin: '15px 0' }}>
                <Steps type='default' current={currentStep}>
                  {Array(totalSteps)
                    .fill(0)
                    .map((_, index) => (
                      <Step
                        key={index}
                        title={
                          <>
                            <span>{titles[index]}</span>
                            {index !== totalSteps - 1 && (
                              <span>
                                <Chevron color='#8187B9' direction='right' />
                              </span>
                            )}
                          </>
                        }
                      />
                    ))}
                </Steps>
              </div>
            )}
          </div>
        )}
        <div className='steps-content fill-remaining-space'>{componentsWithWrapper}</div>
        {!onlyShowFormContent && <div className='wizard-footer-container'>{footerToUse}</div>}
      </div>
    </div>
  );
};

export default Wizard;
