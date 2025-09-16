import { Input, TimePicker } from 'antd';
import breakpoints from 'constants/breakpoints';
import useWindowSize from 'hooks/useWindowSize';
import type { Moment } from 'moment';
import moment from 'moment';
import type { ChangeEvent } from 'react';
import React, { useMemo } from 'react';
import { styled } from 'twin.macro';
import { hasTouchScreenCheck } from 'utils';

import type { ICommonInputProps } from './types';

const TIME_FORMAT = 'HH:mm';
const InputStyled = styled(Input)`
  width: 100%;
  &::-webkit-calendar-picker-indicator {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    background: transparent;
    outline: none;
  }
`;

const TimePickerInput: React.FC<ICommonInputProps> = ({
  name,
  inputClassName,
  onChange,
  defaultValue,
  value,
  onBlur,
}) => {
  const windowSize = useWindowSize();
  const isMobile = useMemo(() => {
    let isMobileCheck = hasTouchScreenCheck();
    if (isMobileCheck) {
      if (windowSize.width < parseFloat(breakpoints.md)) {
        isMobileCheck = true;
      } else isMobileCheck = false;
    }
    return isMobileCheck;
  }, [windowSize]);

  const handleTimeSelect = (time: Moment) => {
    const timeString = moment(time).format(TIME_FORMAT);
    onChange?.(timeString);
  };

  const handleChangeMobileVer = (event: ChangeEvent<HTMLInputElement>) => {
    const timeString = event.target.value;
    onChange?.(timeString);
  };

  // useEffect(() => {
  //   if (defaultValue && onChange) onChange(defaultValue);
  // }, []);

  return (
    <>
      {isMobile ? (
        <InputStyled
          type='time'
          name={name}
          value={value}
          className={`time-picker-input ${inputClassName}`}
          // format={format}
          onChange={handleChangeMobileVer}
          onBlur={onBlur}
        />
      ) : (
        <TimePicker
          style={{ width: '100%' }}
          name={name}
          defaultValue={defaultValue ? moment(defaultValue, TIME_FORMAT) : undefined}
          value={value ? moment(value, TIME_FORMAT) : undefined}
          className={`time-picker-input ${inputClassName}`}
          format={TIME_FORMAT}
          onSelect={handleTimeSelect}
          popupClassName='antd-time-picker-specific'
          onBlur={onBlur}
        />
      )}
    </>
  );
};

export default React.memo(TimePickerInput);
