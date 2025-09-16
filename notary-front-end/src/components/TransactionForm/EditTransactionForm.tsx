import { useMutation } from '@apollo/client';
import CircularProgress from 'components/CircularProgress';
import { CancelButton, ConfirmButton } from 'components/common/DefaultFormButton';
import { transformFormikToSubmissionValues } from 'components/CreateTransactionWizard/helper2';
import { useQueryGetServiceTypeByUser } from 'hooks/apollo/queries/ServiceTypes/useGetServiceTypeByUser';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import { useYupForm } from 'hooks/useYupForm';
import React, { useMemo } from 'react';
import { UPDATE_TRANSACTION } from 'services/graphql/mutations/transactions';
import { defaultNotification } from 'utils';
import type * as Yup from 'yup';

import TransactionFormFields from './TransactionFormFields';
import type { IEditTransactionFormProps, TransactionFormikValues } from './types';
import { transactionValidationSchema } from './validationSchema';

const EditTransactionForm: React.FC<IEditTransactionFormProps> = ({
  closeForm,
  onSubmit,
  transaction,
  callbacks,
  transactionTypes,
  selectedTransactionType: originalSelectedTransactionType,
  locations,
  loading,
}) => {
  const { mainLocation, company } = useCurrentLoggedInUser();

  const { data } = useQueryGetServiceTypeByUser({
    variables: {
      companyId: company?.id,
    },
  });
  const serviceTypesData = data?.findServiceTypeByClientCompany.data;

  const [updateTransaction, { loading: updateTransactionLoading }] = useMutation(UPDATE_TRANSACTION);

  const formInitValues = useMemo((): TransactionFormikValues => {
    const brokerPrice = originalSelectedTransactionType?.defaultPrice?.clientInPersonFee || 0;
    const notaryOffer = transaction?.price?.notaryInPersonOffer || 0;

    const address = transaction?.returnShippingAddress;
    return {
      reference: transaction?.reference || '',
      description: transaction?.description || '',
      transactionType: transaction?.transactionType.id || '',
      requiredScanDoc: transaction?.requiredScanDoc || false,
      assigners: transaction?.assigners.map((user) => user.id) || [],
      brokerPrice,
      notaryOffer,
      address1: address?.address1 || '',
      address2: address?.address2 || '',
      city: address?.city || '',
      state: address?.state || '',
      zip: address?.zip || '',
      location: transaction?.location?.id || '',
      useDefaultLocation: false,
    };
  }, [transaction, originalSelectedTransactionType]);

  const onSubmitForm = async (submitValues: Yup.InferType<typeof transactionValidationSchema>) => {
    const finalValues = transformFormikToSubmissionValues(submitValues);
    if (onSubmit) {
      onSubmit(finalValues);
      return;
    }

    try {
      if (!transaction) throw new Error('Transaction not found');
      await updateTransaction({
        variables: {
          filter: { id: transaction.id },
          updatedDoc: finalValues,
        },
      });
      closeForm();
      callbacks?.onSuccess?.();
      defaultNotification({ success: `Update Transaction successfully!` });
    } catch (err) {
      defaultNotification({ failure: 'Something went wrong! Please try again.' });
      callbacks?.onError?.();
    }
    callbacks?.finally?.();
  };

  const { ReactHookForm } = useYupForm({
    schema: transactionValidationSchema,
    defaultValues: formInitValues,
    enableReinitialize: true,
  });

  return (
    <>
      {loading ? (
        <CircularProgress />
      ) : (
        <ReactHookForm onSubmit={onSubmitForm} className='gx-signin-form gx-form-row0'>
          <TransactionFormFields
            mainLocation={mainLocation}
            locations={locations}
            serviceTypesData={serviceTypesData as any}
            transactionTypes={transactionTypes}
            selectedTransactionTypeState={originalSelectedTransactionType}
          />
          <div style={{ paddingLeft: 16 }}>
            <ConfirmButton
              disabled={!mainLocation}
              isLoading={updateTransactionLoading}
              className='gx-mb-0 gx-mt-2'
              htmlType='submit'>
              Save
            </ConfirmButton>
            <CancelButton type='default' className='gx-mb-0 gx-mt-2' onClick={closeForm}>
              Cancel
            </CancelButton>
          </div>
        </ReactHookForm>
      )}
    </>
  );
};

export default EditTransactionForm;
