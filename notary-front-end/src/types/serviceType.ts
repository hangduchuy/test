import type { GeneralFunction } from 'types/common';
import type { IService, ITransactionType } from 'types/services';

export interface IActiveDataProps {
  activeTransactionType?: ITransactionType;
  activeService?: IService;
}

export interface ITransactionTypeTabsProps extends IActiveDataProps {
  onSubmit?: GeneralFunction;
  formRef: any;
}

export interface IServiceRelatedFormProps extends IActiveDataProps {
  callbackOnCreateSuccess?: GeneralFunction;
  callbackOnEditSuccess?: GeneralFunction;
  callbackOnDeleteSuccess?: GeneralFunction;
  refetch?: GeneralFunction;
}

export interface IServiceRelatedModalProps extends IServiceRelatedFormProps {
  modalVisible?: string;
  closeModal: GeneralFunction;
}

export interface ITransactionTypeDrawer extends IActiveDataProps {
  drawerVisible?: boolean;
  transactionTypeManagePermission?: boolean;
  closeDrawer: GeneralFunction;
  refetch?: GeneralFunction;
}
