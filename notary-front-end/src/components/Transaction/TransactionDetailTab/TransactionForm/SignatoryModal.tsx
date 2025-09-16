import { Col, Row } from 'antd';
import { ConfirmButton } from 'components/common/DefaultFormButton';
import DefaultModal from 'components/common/DefaultModal';
import type { ICompactSignatory } from 'components/CreateTransactionWizard/types';
import InputFieldsGenerator from 'components/InputFieldsGenerator';
import type { InputProps } from 'components/InputFieldsGenerator/types';
import { FormActionButtonStyled } from 'components/ProfileContent/styled';
import { useYupForm } from 'hooks/useYupForm';
import get from 'lodash/get';
import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { GeneralFunction } from 'types/common';
import { FormButtonType } from 'types/profile';
import type { ISignatoryInputProps } from 'types/transaction';
import { ModalTypeEnum } from 'types/transaction';
import * as Yup from 'yup';

import AppointmentSignatoryCreation from './Appointment/AppointmentSignatoryCreation';

const SignatoryModal: React.FC<{
  modalType?: ModalTypeEnum | string;
  isLoading?: boolean;
  data?: ISignatoryInputProps & { id: string };
  closeModal?: GeneralFunction;
  backToPreviousStep: GeneralFunction;
  onAssignSignatoriesToTransactionClick?: (value: ICompactSignatory[], callback?: GeneralFunction) => void;
  editSignatory?: (newValue: ISignatoryInputProps, id: string) => void;
}> = ({ modalType, data, isLoading, backToPreviousStep, onAssignSignatoriesToTransactionClick, editSignatory }) => {
  const [assignedSignatories, setAssignedSignatories] = useState<ICompactSignatory[]>([]);
  const { t } = useTranslation();
  const isAddModal = modalType === ModalTypeEnum.ADD_SIGNATORY;
  const isEditModal = modalType === ModalTypeEnum.EDIT_SIGNATORY;
  const filterData = {
    ...data,
    phone: get(data, ['contacts', '0', 'number'], ''),
  };

  const signatorySchema = useMemo(
    () =>
      Yup.object({
        firstName: Yup.string().required('Required'),
        lastName: Yup.string().required('Required'),
        email: Yup.string().email('Wrong email format').required('Required'),
        phone: Yup.string().validatePhoneNumber('Wrong format'),
        address1: Yup.string().notRequired(),
        // address2: Yup.string().notRequired(),
        city: Yup.string().notRequired(),
        state: Yup.string().notRequired(),
        zip: Yup.string()
          .matches(/(^\d{5}$)|(^\d{9}$)|(^\d{5}-\d{4}$)/, 'Wrong format')
          .notRequired(),
      }),
    [],
  );

  const formFields: InputProps[] = useMemo(
    () => [
      {
        label: 'Phone',
        name: 'phone',
        placeholder: 'Phone number',
        inputSettings: { isPhoneNumber: true },
        sideFields: [{ label: 'Email', name: 'email', size: 12, disabled: modalType === ModalTypeEnum.EDIT_SIGNATORY }],
      },
      { label: 'Last Name', name: 'lastName', sideFields: [{ label: 'First Name', name: 'firstName', size: 12 }] },
      // {
      //   label: (
      //     <span>
      //       Address Line 1 <i>(optional)</i>
      //     </span>
      //   ),
      //   name: 'address1',
      //   addressSuggestion: true,
      //   addressSuggestionSubFields: {
      //     address1: 'address1',
      //     city: 'city',
      //     zip: 'zip',
      //     state: 'state',
      //   },
      // },
      // {
      //   label: (
      //     <span>
      //       Address Line 2 <i>(optional)</i>
      //     </span>
      //   ),
      //   name: 'address2',
      // },
      // {
      //   label: (
      //     <span>
      //       City <i>(optional)</i>
      //     </span>
      //   ),
      //   name: 'city',
      // },
      // {
      //   label: (
      //     <span>
      //       Zip <i>(optional)</i>
      //     </span>
      //   ),
      //   name: 'zip',
      //   sideFields: [
      //     {
      //       label: (
      //         <span>
      //           State <i>(optional)</i>
      //         </span>
      //       ),
      //       name: 'state',
      //       type: INPUT_TYPE.SELECT,
      //       size: 12,
      //       inputOptions: usStatesSelectOptions,
      //     },
      //   ],
      // },
    ],
    [modalType],
  );

  const initialValues = filterData || {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    // address1: '',
    // address2: '',
    // city: '',
    // state: '',
    // zip: '',
  };

  const onSubmit = (value: any) => {
    // closeModal();
    editSignatory?.(value, filterData?.id || '');
  };

  const onCancel = () => {
    backToPreviousStep();
  };

  const modalMainText = isAddModal ? 'Add Signatory' : 'Edit Signatory';

  const { ReactHookForm } = useYupForm({
    schema: signatorySchema,
    defaultValues: initialValues,
    enableReinitialize: true,
  });
  return (
    <DefaultModal
      props={{
        title: modalMainText,
        visible: isAddModal || isEditModal,
        destroyOnClose: true,
        onCancel,
        width: 800,
        maskClosable: false,
      }}>
      {isEditModal ? (
        <ReactHookForm onSubmit={onSubmit} className='gx-form-row0'>
          <InputFieldsGenerator formFields={formFields} />
          <Row className='mt-4 justify-center'>
            <Col>
              <ConfirmButton
                width='auto'
                isLoading={isLoading}
                buttonType='primary'
                htmlType='submit'
                className='gx-mb-0'>
                Save
              </ConfirmButton>
              <FormActionButtonStyled
                buttonType='default'
                $type={FormButtonType.CANCEL}
                className='gx-mb-0'
                htmlType='button'
                onClick={onCancel}>
                {t('appModule.cancel')}
              </FormActionButtonStyled>
            </Col>
          </Row>
        </ReactHookForm>
      ) : (
        <div>
          <AppointmentSignatoryCreation
            assignedSignatories={assignedSignatories}
            setAssignedSignatories={setAssignedSignatories}
          />
          <Row className='mt-8 justify-center'>
            <Col>
              <ConfirmButton
                width='auto'
                isLoading={isLoading}
                buttonType='primary'
                className='gx-mb-0'
                onClick={() => {
                  onAssignSignatoriesToTransactionClick?.(assignedSignatories, () => {
                    setAssignedSignatories([]);
                  });
                }}
                disabled={assignedSignatories.length === 0}>
                Save
              </ConfirmButton>
              <FormActionButtonStyled
                buttonType='default'
                $type={FormButtonType.CANCEL}
                className='gx-mb-0'
                onClick={onCancel}>
                {t('appModule.cancel')}
              </FormActionButtonStyled>
            </Col>
          </Row>
        </div>
      )}
    </DefaultModal>
  );
};

export default React.memo(SignatoryModal);
