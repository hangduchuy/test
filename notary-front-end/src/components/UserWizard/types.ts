import type { IWizardFormProps, IWizardStep } from 'components/Wizard/types';
import type { IUser } from 'types/user';

export interface IUserWizardFormProps extends IWizardFormProps {
  userInfo: IUser;
}

export type IUserWizardStep = IWizardStep<IUserWizardFormProps>;
