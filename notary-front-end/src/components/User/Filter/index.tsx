import { Col, Row } from 'antd';
import ByStateFilterBar from 'components/AppointmentFilterBars/ByStateFilterBar';
import FilterBar from 'components/common/FilterBar';
import { useInfiniteGetCompanyLocation } from 'hooks/apollo/queries/Transactions/useGetCompanyLocation';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import { useQueryParamsAsKeyValuePair } from 'hooks/useQueryParams';
import capitalize from 'lodash/capitalize';
import { FilterContainerStyled } from 'pages/styled';
import React, { useMemo } from 'react';
import { useHistory } from 'react-router';
import { styled } from 'twin.macro';
import type { ILocation } from 'types/location';
import { CompanyRoleEnum, RoleEnum, UserStatusEnum } from 'types/user';
import { formatAddress, getNewQueryString } from 'utils';
// import { IMultipleFilterOptionsProps } from 'routes/Users/components/UsersList/types';

const OuterContainerStyled = styled(Col)`
  padding: 16px 16px 0;
  @media screen and (max-width: 680px) {
  }
`;

const statusFilterBarOptions = [
  { label: `By Status: ${capitalize(UserStatusEnum.REGISTERED)}`, value: UserStatusEnum.REGISTERED },
  { label: `By Status: ${capitalize(UserStatusEnum.SENT)}`, value: UserStatusEnum.SENT },
  { label: `By Status: ${capitalize(UserStatusEnum.ACTIVE)}`, value: UserStatusEnum.ACTIVE },
  { label: `By Status: ${capitalize(UserStatusEnum.DISABLED)}`, value: UserStatusEnum.DISABLED },
];
const accountTypeFilterBarOptions = [
  { label: `By Role: ${capitalize(RoleEnum.ADMIN)}`, value: RoleEnum.ADMIN },
  { label: `By Role: ${capitalize(RoleEnum.NOTARY)}`, value: RoleEnum.NOTARY },
  { label: `By Role: ${capitalize(RoleEnum.CLIENT)}`, value: RoleEnum.CLIENT },
];
const verificationStatusFilterBarOptions = [
  { label: 'Verified', value: true },
  { label: 'Unverified', value: false },
];

const Filter: React.FC = () => {
  const query = useQueryParamsAsKeyValuePair();
  const history = useHistory();
  const { role, companyRole, usersLocations } = useCurrentLoggedInUser();
  const isUserAdmin = role === RoleEnum.ADMIN;
  const onRoleSelectChange = (value: any) => {
    let queryValue = value;
    if (value === 'notSpecified') {
      queryValue = undefined;
    }

    const queryString = getNewQueryString(history.location.search, {
      role: queryValue,
      page: undefined,
      isVerified: value !== RoleEnum.NOTARY ? undefined : query?.isVerified,
    });
    history.push({ pathname: history.location.pathname, search: queryString });
  };

  const isCompanyAdmin = companyRole === CompanyRoleEnum.ADMIN;

  const { data: locationsData } = useInfiniteGetCompanyLocation<ILocation>({
    queryProps: {
      variables: {
        pagination: { take: 50 },
      },
      skip: !isCompanyAdmin,
    },
  });

  const locations = isCompanyAdmin ? locationsData : usersLocations?.map((uL) => uL.location) || [];

  const locationsFilter = useMemo(
    () => locations.map((loc: ILocation) => ({ label: `${loc.name} - ${formatAddress(loc.address)}`, value: loc.id })),
    [locations],
  );

  const filterContainerStyle = { width: 300, maxWidth: '33%' };

  return (
    <>
      {isUserAdmin ? (
        <>
          <div className='flex flex-wrap sm:flex-nowrap'>
            <FilterContainerStyled style={filterContainerStyle} className='pb-4 sm:mr-3 sm:p-0'>
              <FilterBar
                placeholder='Choose status...'
                options={statusFilterBarOptions}
                notSpecifiedValueLabel=''
                name='status'
                inputSettings={{ allowClear: true }}
              />
            </FilterContainerStyled>
            <FilterContainerStyled style={filterContainerStyle} className='pb-4 sm:mr-3 sm:p-0'>
              <FilterBar
                placeholder='Choose account type...'
                options={accountTypeFilterBarOptions}
                notSpecifiedValueLabel=''
                onChange={onRoleSelectChange}
                name='role'
                inputSettings={{ allowClear: true }}
              />
            </FilterContainerStyled>
            <FilterContainerStyled style={filterContainerStyle} className='sm:mr-3 sm:p-0'>
              <FilterBar
                disabled={query?.role !== RoleEnum.NOTARY}
                placeholder='Choose verification...'
                options={verificationStatusFilterBarOptions}
                notSpecifiedValueLabel=''
                name='isVerified'
                inputSettings={{ allowClear: true }}
              />
            </FilterContainerStyled>
          </div>
          <Row>
            <OuterContainerStyled>
              <ByStateFilterBar />
            </OuterContainerStyled>
          </Row>
        </>
      ) : (
        <Row style={{ marginTop: -16 }}>
          <OuterContainerStyled style={{ width: '100%' }}>
            <FilterContainerStyled style={{ width: '100%', maxWidth: 400 }}>
              {locationsFilter.length > 1 && (
                <FilterBar
                  placeholder='Choose Locations...'
                  options={locationsFilter}
                  notSpecifiedValueLabel='All locations'
                  name='location'
                />
              )}
              {locations.length === 1 && (
                <div>
                  {locations?.[0].name} - {formatAddress(locations?.[0].address)}
                </div>
              )}
              {locations.length === 0 && <div>No Locations</div>}
            </FilterContainerStyled>
          </OuterContainerStyled>
        </Row>
      )}
    </>
  );
};

export default React.memo(Filter);
