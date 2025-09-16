import classNames from 'classnames';
import CircularProgress from 'components/CircularProgress';
import { ConfirmButton } from 'components/common/DefaultFormButton';
import Portal from 'components/common/Portal';
import type { ITransactionFormProps } from 'components/CreateTransactionWizard/types';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import { useYupForm } from 'hooks/useYupForm';
import React, { useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import TransactionWizardAction from 'redux/transaction-wizard/transaction-wizard.action';
import { transactionWizardInitData } from 'redux/transaction-wizard/transaction-wizard.reducer';
import TransactionWizardSelectors from 'redux/transaction-wizard/transaction-wizard.selectors';
import type { IStep1Data, TransactionWizardState } from 'redux/transaction-wizard/types';
import { useGetFormServiceTypesQuery } from 'services/graphql/_generated_/hooks-types';
import { getElementById } from 'utils';
import type * as Yup from 'yup';

import TransactionFormFields from '../../TransactionForm/TransactionFormFields';
import type { TransactionFormikValues } from '../../TransactionForm/types';
import { transactionValidationSchema } from '../../TransactionForm/validationSchema';
import { useSubmitOnDataChange } from '../hooks';

const GeneralFormWizard: React.FC<ITransactionFormProps> = ({
  locations,
  buttonLabel,
  onClickNext,
  isActive,
  btnContainerQuerySelector,
}) => {
  const dispatch = useDispatch();
  const currentUser = useCurrentLoggedInUser();
  const { mainLocation, company } = currentUser;

  const { data } = useGetFormServiceTypesQuery({
    variables: {
      companyId: company?.id,
    },
  });
  const serviceTypesData = data?.findServiceTypeByClientCompany.data || [];
  const transactionTypes = serviceTypesData?.flatMap((serviceType) => serviceType.transactionTypesByClientCompany);

  const { generalInformation } = useSelector(TransactionWizardSelectors.getStep1);
  const { setSubmitButtonClicked, stepData } = useSubmitOnDataChange<
    TransactionWizardState['step1']['generalInformation']
  >(generalInformation, transactionWizardInitData.step1.generalInformation, onClickNext);

  const onSubmitForm = async (submitValues: Yup.InferType<typeof transactionValidationSchema>) => {
    const newGeneralInformation = (await transactionValidationSchema.validate(
      submitValues,
    )) as unknown as IStep1Data['generalInformation'];
    dispatch(
      TransactionWizardAction.setStepData({
        step1: {
          generalInformation: newGeneralInformation,
        },
      }),
    );

    setSubmitButtonClicked(true);
  };

  const formInitValues: TransactionFormikValues = useMemo(() => {
    const initTransactionType = getElementById(stepData?.transactionType, transactionTypes);
    const brokerPrice = stepData?.brokerPrice || initTransactionType?.defaultPrice?.clientInPersonFee || 0;
    const notaryOffer = stepData?.notaryOffer || initTransactionType?.defaultPrice?.notaryGetInPerson || 0;

    return {
      reference: stepData?.reference || '',
      description: stepData?.description || '',
      transactionType: stepData?.transactionType || '',
      requiredScanDoc: stepData?.requiredScanDoc || false,
      assigners: stepData?.assigners.length ? stepData.assigners : [currentUser.id],
      brokerPrice,
      notaryOffer,
      address1: stepData?.address1 || '',
      address2: stepData?.address2 || '',
      city: stepData?.city || '',
      state: stepData?.state || '',
      zip: stepData?.zip || '',
      location: stepData?.location || currentUser.mainLocation?.id || '',
      useDefaultLocation: stepData?.useDefaultLocation || true,
    };
  }, [stepData, currentUser.id, currentUser.mainLocation?.id]);

  const { methods, ReactHookForm } = useYupForm({
    defaultValues: formInitValues,
    schema: transactionValidationSchema,
    enableReinitialize: true,
  });

  if (!mainLocation) {
    return <CircularProgress />;
  }

  return (
    <div className='last-fill-remaining-space'>
      <ReactHookForm className='gx-signin-form gx-form-row0' onSubmit={onSubmitForm}>
        <TransactionFormFields mainLocation={mainLocation} locations={locations} serviceTypesData={serviceTypesData} />
        <Portal containerQuerySelector={btnContainerQuerySelector}>
          <ConfirmButton
            disabled={!mainLocation}
            // isLoading={createTransactionLoading}
            className={classNames({ 'gx-d-none': !isActive })}
            onClick={methods.handleSubmit(onSubmitForm)}
            htmlType='submit'>
            {buttonLabel}
          </ConfirmButton>
        </Portal>
      </ReactHookForm>
    </div>
  );
};

export default React.memo(GeneralFormWizard);
