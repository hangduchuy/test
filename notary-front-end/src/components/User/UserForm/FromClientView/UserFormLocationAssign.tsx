import AssignLocationRoleForm from 'components/common/AssignLocationRoleForm';
import { useTwoColumnsUserFormProps } from 'components/User/CreateUserModal/components/hooks2';
import type { CSSProperties } from 'react';
import React, { useEffect, useMemo, useRef } from 'react';
import type { GeneralFunction } from 'types/common';
import type { ILocation } from 'types/location';
import { LocationRole } from 'types/location';
import type { IUser } from 'types/user';

const UserFormLocationAssign: React.FC<{
  user?: IUser;
  setInputValues: (v: (c: any) => any) => any;
  inputValues: Record<string, string>;
  style?: CSSProperties;
  minimizeThreshold?: number;
  locations?: ILocation[];
  onRightColumnSearch?: (v: string) => any;
  selectedLocations?: IUser[];
  fetchMoreLocations?: GeneralFunction;
}> = ({
  user,
  setInputValues,
  inputValues,
  style,
  minimizeThreshold,
  locations,
  onRightColumnSearch,
  selectedLocations,
  fetchMoreLocations,
}) => {
  const usersLocations = useMemo(() => user?.usersLocations, [user]);
  const initUsersLocationValuesRef = useRef<Record<string, string>>({});

  useEffect(() => {
    if (user && usersLocations)
      {setInputValues(() => {
        const usersLocationsByLocationId = usersLocations?.reduce((acc, userLoc) => {
          let locationRole = LocationRole.NONE;
          if (userLoc.manageUsersPermission) {
            locationRole = LocationRole.LOCATION_ADMIN;
          } else if (userLoc.clientPermission) {
            locationRole = LocationRole.EMPLOYEE;
          }
          acc[userLoc.location?.id] = locationRole;
          return acc;
        }, {} as Record<string, any>);
        const newInputValues = { ...usersLocationsByLocationId };
        initUsersLocationValuesRef.current = newInputValues;
        return newInputValues;
      });}
  }, [usersLocations]);

  const { rightColumnMapper, leftColumnMapper } = useTwoColumnsUserFormProps();

  const locationsDataForRightColumn = useMemo(
    () => locations?.filter((loc) => !inputValues[loc.id]),
    [locations, inputValues],
  );

  useEffect(() => {
    if (locationsDataForRightColumn && locationsDataForRightColumn.length < 8) {
      fetchMoreLocations?.();
    }
  }, [locationsDataForRightColumn]);

  const onRightClick = (v: ILocation) => {
    setInputValues((c) => ({ ...c, [v.id]: LocationRole.EMPLOYEE }));
  };

  const leftColumnData = useMemo(
    () => selectedLocations?.filter((loc) => !!inputValues[loc.id]) || [],
    [inputValues, locations, selectedLocations],
  );

  const onLeftColumnSelectChange = (value: LocationRole, loc: ILocation) => {
    setInputValues((c) => ({ ...c, [loc.id]: value }));
  };

  const onLeftColumnDeleteRow = (loc: ILocation) => {
    setInputValues((c) => {
      const current = { ...c };
      delete current[loc.id];
      return current;
    });
  };

  return (
    <AssignLocationRoleForm
      style={style}
      minimizeThreshold={minimizeThreshold}
      leftProps={{
        data: leftColumnData,
        dataMapper: leftColumnMapper,
        title: 'Location Assigned',
        values: inputValues,
        onChange: onLeftColumnSelectChange,
        onDelete: onLeftColumnDeleteRow,
      }}
      rightProps={{
        data: locationsDataForRightColumn,
        dataMapper: rightColumnMapper,
        onClick: onRightClick,
        onSearch: onRightColumnSearch,
        onScroll: fetchMoreLocations,
      }}
    />
  );
};

export default React.memo(UserFormLocationAssign);
