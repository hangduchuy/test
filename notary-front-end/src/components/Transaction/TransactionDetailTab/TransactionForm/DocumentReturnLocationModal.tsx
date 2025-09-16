import { useMutation } from '@apollo/client';
import { Button } from 'antd';
import { CancelButton, ConfirmButton } from 'components/common/DefaultFormButton';
import DefaultModal from 'components/common/DefaultModal';
import InputFieldsGenerator from 'components/InputFieldsGenerator';
import type { InputProps } from 'components/InputFieldsGenerator/types';
import { ERRORS } from 'constants/notify';
import { usStatesSelectOptions } from 'constants/usStates';
import { useYupForm } from 'hooks/useYupForm';
import React, { useEffect, useState } from 'react';
import { UPDATE_TRANSACTION } from 'services/graphql/mutations/transactions';
import type { GeneralFunction } from 'types/common';
import { INPUT_TYPE } from 'types/input';
import type { IAddress } from 'types/transaction';
import { defaultNotification } from 'utils';
import * as Yup from 'yup';

import type { IDocumentReturnLocationModalTransaction } from './types';

const addressValidationSchema = Yup.object({
  address1: Yup.string().max(75, 'Maximum length is 75').required('Required'),
  address2: Yup.string().max(46, 'Maximum length is 46').notRequired(),
  city: Yup.string().max(50, 'Maximum length is 50').required('Required'),
  state: Yup.string().nullable().required('Required'),
  zip: Yup.string()
    .matches(/(^\d{5}$)|(^\d{9}$)|(^\d{5}-\d{4}$)/, 'Wrong format')
    .required('Required'),
});

const DocumentReturnLocationModal: React.FC<{
  visible?: boolean;
  transaction?: IDocumentReturnLocationModalTransaction;
  closeModal: GeneralFunction;
  refetchTransactionData?: GeneralFunction;
}> = ({ visible, transaction, closeModal }) => {
  const documentReturnAddress = transaction?.returnShippingAddress as IAddress;
  const transactionAddress = transaction?.location?.address as IAddress;
  // const [locationSetting, setLocationSetting] = useState<'default' | 'addNew'>();

  const [initValues, setInitValues] = useState<Yup.InferType<typeof addressValidationSchema>>({
    address1: '',
    address2: '',
    city: '',
    state: '',
    zip: '',
  });

  // useEffect(() => {
  //   if (formatAddress(transactionAddress) === formatAddress(documentReturnAddress)) {
  //     setLocationSetting('default');
  //   } else {
  //     setLocationSetting('addNew');
  //   }
  // }, [transactionAddress, documentReturnAddress]);
  useEffect(() => {
    if (documentReturnAddress) setInitValues(documentReturnAddress);
  }, [documentReturnAddress]);

  const { methods, ReactHookForm } = useYupForm({
    schema: addressValidationSchema,
    defaultValues: initValues,
    enableReinitialize: true,
  });

  const onUseDefaultLocationClick = () => {
    if (transactionAddress) {
      methods.reset(transactionAddress);
    }
  };

  const inputProps: InputProps[] = [
    {
      label: 'Address Line 1',
      name: 'address1',
      addressSuggestion: true,
      addressSuggestionSubFields: {
        address1: 'address1',
        city: 'city',
        zip: 'zip',
        state: 'state',
      },
    },
    { label: 'Address Line 2', name: 'address2' },
    { label: 'City', name: 'city' },
    {
      label: 'Zip code',
      name: 'zip',
      sideFields: [
        {
          size: 12,
          label: 'State',
          name: 'state',
          type: INPUT_TYPE.SELECT,
          inputOptions: usStatesSelectOptions,
        },
      ],
    },
  ];

  // const dataFields: DataFieldProps[] = useMemo(
  //   () => [
  //     {
  //       label: 'Address Line 1',
  //       value: documentReturnAddress?.address1,
  //     },
  //     { label: 'Address Line 2', value: documentReturnAddress?.address2 },
  //     { label: 'City', value: documentReturnAddress?.city },
  //     {
  //       label: 'Zip code',
  //       value: documentReturnAddress?.zip,
  //       sideFields: [
  //         {
  //           label: 'State',
  //           value: documentReturnAddress?.state,
  //           size: 12,
  //         },
  //       ],
  //     },
  //   ],
  //   [documentReturnAddress],
  // );

  const [updateTransaction, { loading }] = useMutation(UPDATE_TRANSACTION);
  const onSubmit = async (v: Yup.InferType<typeof addressValidationSchema>) => {
    try {
      await updateTransaction({
        variables: {
          filter: {
            id: transaction?.id,
          },
          updatedDoc: {
            returnShippingAddress: v,
          },
        },
      });
      defaultNotification({ success: 'Change document return address successfully!' });
      closeModal();
    } catch (err) {
      defaultNotification({ failure: ERRORS.DEFAULT_MUTATION_ERROR });
    }
  };
  return (
    <DefaultModal
      props={{ visible, title: 'Edit Default Return Documents Address', destroyOnClose: true, onCancel: closeModal }}>
      <div className='px-4'>
        <div className='mb-3'>
          {/* <InputComponent
            type={INPUT_TYPE.RADIO}
            name='locationOption'
            inputOptions={[
              { value: 'default', label: 'Default Location Address' },
              { value: 'addNew', label: 'Add New Location Address' },
            ]}
            value={locationSetting}
            onChange={onLocationSettingChange}
          /> */}
          <Button className='!mb-0' onClick={onUseDefaultLocationClick}>
            Use Default Location
          </Button>
        </div>
        <ReactHookForm onSubmit={onSubmit}>
          <InputFieldsGenerator formFields={inputProps} />
          <div className='mt-3 flex items-center'>
            <ConfirmButton htmlType='submit' isLoading={loading}>
              Save
            </ConfirmButton>
            <CancelButton onClick={closeModal}>Cancel</CancelButton>
          </div>
        </ReactHookForm>
      </div>
    </DefaultModal>
  );
};

export default React.memo(DocumentReturnLocationModal);
