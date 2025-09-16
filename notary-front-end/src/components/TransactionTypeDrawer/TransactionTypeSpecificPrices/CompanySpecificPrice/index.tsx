import { Avatar, Tag } from 'antd';
import CircularProgress from 'components/CircularProgress';
import { selectValueSeparator } from 'constants/selectValueSeparator';
import { useInfiniteGetCompanyForTransactionTypesPrices } from 'hooks/apollo/queries/Transactions/useGetCompanyForTransactionTypesPrices';
import React, { useEffect, useState } from 'react';
import type { ICompany } from 'types/company';
import type { ITransactionTypeTabsProps } from 'types/serviceType';
import type { IUser } from 'types/user';
import { UserStatusEnum } from 'types/user';
import { getDefaultAvatarUrl } from 'utils';
import { getRoleTagProps } from 'utils/user';

import CommonTransactionTypePriceStructure from '../CommonTransactionTypePriceStructure';
import TransactionTypeSpecificsInput from './TransactionTypeSpecificsInput';
import type { IPriceSettingsAsReactState, OnPriceChangeFuncType, OnPriceDeleteFuncType } from './types';

interface IPriceSettingSubmitValueForCompany {
  priceRON?: number[];
  priceInPerson?: number[];
  company: string[];
}

const CompanySpecificPrice: React.FC<ITransactionTypeTabsProps> = ({ activeTransactionType, onSubmit, formRef }) => {
  const [deletedPriceSetting, setDeletedPriceSetting] = useState<Record<string, boolean>>();
  const [newPriceSettings, setNewPriceSettings] = useState<Record<string, IPriceSettingsAsReactState>>();

  const userSelectOptionsMapper = (user: IUser) => {
    const tagProps = getRoleTagProps(user.role);
    const userFullName = `${user.firstName} ${user.lastName}`;
    return {
      value: `${userFullName}${selectValueSeparator}${user.id}`,
      label: (
        <div className='gx-d-flex gx-align-items-center'>
          <Avatar
            style={{ width: 25, height: 25 }}
            className='gx-mr-2'
            src={user.avatar?.thumbnailPipeFrom || getDefaultAvatarUrl(userFullName)}
          />
          <div>{`${user.firstName} ${user.lastName}`}</div>
          <div style={{ margin: '0 5px' }}>-</div>
          <Tag className='gx-m-0' color={tagProps.color}>
            {tagProps.text}
          </Tag>
        </div>
      ),
    };
  };

  const notExistsUuid = 'e9163554-052e-4fee-a427-c40e2eab1a3a';
  const { loading, fetchNextPageData, data: companies, fetchByQuery } = useInfiniteGetCompanyForTransactionTypesPrices({
    optionMapper: userSelectOptionsMapper,
    queryProps: {
      variables: {
        transactionType: activeTransactionType?.id || notExistsUuid,
        status: UserStatusEnum.ACTIVE,
      },
    },
  });

  useEffect(() => {
    if (!activeTransactionType) {
      setDeletedPriceSetting({});
      setNewPriceSettings(undefined);
    }
  }, [activeTransactionType]);

  const onDeleteInitPriceSettings: OnPriceDeleteFuncType = (userId) => {
    setDeletedPriceSetting((c) => ({ ...c, [userId]: true }));
  };

  const onNewPriceSettingsChange: OnPriceChangeFuncType = (value, selectedCompanyId, isRON) => {
    setNewPriceSettings((c) => {
      const current = { ...(c || {}) };
      const key = isRON ? 'priceRON' : 'priceInPerson';
      if (!current[selectedCompanyId]) {
        current[selectedCompanyId] = {};
      }
      current[selectedCompanyId][key] = parseFloat(value);
      return current;
    });
    onDeleteInitPriceSettings(selectedCompanyId);
  };

  const onDeleteNewPriceSettings: OnPriceDeleteFuncType = (companyId) => {
    setNewPriceSettings((c) => {
      const current = { ...(c || {}) };
      delete current[companyId];
      return current;
    });
  };

  const handleSubmit = () => {
    const submitPriceValues = companies?.reduce(
      (acc: IPriceSettingSubmitValueForCompany, company: ICompany) => {
        const companyId = company.id;
        const existedCompanyPrice = deletedPriceSetting?.[companyId] ? undefined : company.specificPrices?.[0];
        const submitCompanyPrice = newPriceSettings?.[companyId] || existedCompanyPrice;
        if (submitCompanyPrice) {
          acc.priceInPerson?.push(submitCompanyPrice.priceInPerson || 0);
          acc.priceRON?.push(submitCompanyPrice.priceRON || 0);
          acc.company?.push(companyId);
        }
        return acc;
      },
      { priceRON: [], priceInPerson: [], company: [] },
    );
    onSubmit?.(submitPriceValues);
  };

  // eslint-disable-next-line no-param-reassign
  formRef.current = { handleSubmit };

  const handleAddSpecificPriceClick = (newSpecificPriceCompany?: ICompany) => {
    if (newSpecificPriceCompany)
      {setNewPriceSettings((c) => ({
        ...(c || {}),
        [newSpecificPriceCompany.id]: {
          priceInPerson: 0,
          priceRON: 0,
          company: newSpecificPriceCompany,
        },
      }));}
  };
  // const isPriceSettingsEmpty = useMemo(() => {
  //   const isPriceSettingExist = (priceSettings?.length || 0) > 0;
  //   const isNewlyAddedPriceSettingExist = (newPriceSettings?.length || 0) > 0;
  //   if (!isPriceSettingExist && !isNewlyAddedPriceSettingExist) return true;
  //   if (
  //     !!deletedPriceSetting &&
  //     priceSettings?.every((price) => deletedPriceSetting?.[price.user.id]) &&
  //     !isNewlyAddedPriceSettingExist
  //   )
  //     return true;
  //   return false;
  // }, [priceSettings, newPriceSettings, deletedPriceSetting]);

  // const isSelectedUserNewPrice = !!selectedUser && newPriceSettings?.some((price) => price.user.id === selectedUser.id);
  // const isSelectedUserInitPrice =
  //   !!selectedUser &&
  //   priceSettings?.some((price) => price.user.id === selectedUser?.id && !deletedPriceSetting?.[selectedUser.id]);
  // const isSelectedUserPriceSettingNotExist = !!selectedUser && !isSelectedUserInitPrice && !isSelectedUserNewPrice;

  return (
    <CommonTransactionTypePriceStructure
      onSearch={fetchByQuery}
      searchPlaceholder='Search User...'
      fetchMoreData={fetchNextPageData}>
      <>
        {loading && !(!!companies && companies.length > 0) && <CircularProgress />}
        {companies?.map((company: ICompany, index) => {
          const companyId = company.id;
          const initPriceSetting = company.specificPrices?.[0];
          const isCompanyWithExistedTransactionType = !!initPriceSetting && !deletedPriceSetting?.[companyId];
          const priceDetail = isCompanyWithExistedTransactionType ? initPriceSetting : undefined;
          const newPriceDetail = newPriceSettings?.[companyId];
          return (
            <TransactionTypeSpecificsInput
              key={companyId}
              isVisible
              index={index}
              onPriceChange={onNewPriceSettingsChange}
              onCreateNewPriceClick={handleAddSpecificPriceClick}
              companyDetail={company}
              priceDetail={newPriceDetail || priceDetail}
              onDelete={isCompanyWithExistedTransactionType ? onDeleteInitPriceSettings : onDeleteNewPriceSettings}
            />
          );
        })}
        {loading && !!companies && !!companies.length && (
          <div>
            <CircularProgress />
          </div>
        )}
      </>
    </CommonTransactionTypePriceStructure>
  );
};

export default React.memo(CompanySpecificPrice);
