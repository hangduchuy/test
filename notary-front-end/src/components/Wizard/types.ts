import type { ReactNode } from 'react';
import type React from 'react';
import type { GeneralFunction } from 'types/common';

// Props definition for the "Wizard" component
export type IWizardProps = {
  /**
   * A zero-based index representing the current step in the Wizard.
   * This will control which form and which step in the process indicator to show.
   * It should be updated appropriately when the "Next" or "Previous" button is clicked.
   */
  currentStep: number;

  /**
   * Each element in the array corresponds to one step, and will be displayed when that step is active.
   * The length of the array should equal the total number of steps in the wizard.
   */
  computedSteps: IComputedWizardStep[];

  /**
   * A JSX element representing a fully customized footer.
   *
   * This has the highest priority. If provided, it will replace the entire default footer.
   */
  customFooter?: ReactNode;

  /**
   * A JSX element representing the primary section (top) of the footer.
   *
   * If this is provided, it replaces the `DEFAULT_PRIMARY_FOOTER_SECTION`.
   */
  primaryFooterSection?: ReactNode;

  /**
   * A JSX element representing the secondary section (bottom) of the footer.
   *
   * If this is provided, it is used along with either the `primaryFooterSection` or
   * the `DEFAULT_PRIMARY_FOOTER_SECTION` if any of the defaultCallBacks property is provided
   *
   * If this is not, this section will not be rendered
   */
  secondaryFooterSection?: ReactNode;

  defaultButtons?: {
    /**
     * A callback function that is executed when the default "Next" button is clicked.
     *
     * If this provided without `primaryFooterSection` AND `customFooter`, a `DEFAULT_PRIMARY_FOOTER_SECTION` will be rendered with the default "Next" button
     *
     * *This callback will be ignored if the Form Component already have a onClickNext defined*
     */
    onNext?: GeneralFunction;

    /**
     * A callback function that is executed when the default "Previous" button is clicked.
     *
     * If this provided without `primaryFooterSection` AND `customFooter`, a `DEFAULT_PRIMARY_FOOTER_SECTION` will be rendered with the default "Previous" button
     */
    onPrevious?: GeneralFunction;

    /**
     * A callback function that is executed when the default "Cancel" button is clicked.
     *
     * If this provided without `primaryFooterSection` AND `customFooter`, a `DEFAULT_PRIMARY_FOOTER_SECTION` will be rendered with the default "Cancel" button
     */
    onCancel?: GeneralFunction;

    /**
     * A boolean value that determines whether the default "Previous" button is disabled.
     */
    disablePrevious?: boolean;

    /**
     * A boolean value that determines whether the default "Cancel" button is disabled.
     */
    disableCancel?: boolean;
  };

  onlyShowFormContent?: boolean;
  hideFinalStep?: boolean;
  haveHeaderLogo?: boolean;
  title: string;

  containerClassNames?: string;
  formContainerClassNames?: string;
};

// Props for the component used in each step of the Wizard
export interface IWizardFormProps {
  onClickNext?: GeneralFunction;
  buttonLabel?: ReactNode;
  isActive?: boolean;
  btnContainerQuerySelector: string;
  refetch?: GeneralFunction;
  nextLoading?: boolean;
}

// Represents each step in the wizard, including its locale-aware title and associated component.
export interface IWizardStep<WizardFormProps extends IWizardFormProps = IWizardFormProps> {
  titleId: string;
  component: React.FC<WizardFormProps>;
}

export type IFormProps<T> = Omit<T, 'isActive'>;

// Represents the actual content that will be rendered, it's slightly different from IWizardStep
// 1. The `title` is the actual title that will be rendered, not just the reference titleId
// 2. The `component` is more general since it might be just a loading indicator or nothing (if we don't want to pre-render components)
export interface IComputedWizardStep {
  title: string;
  component: JSX.Element | null;
}
