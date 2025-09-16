import React from 'react';
import type { GeneralFunction } from 'types/common';

import ButtonWithSpinner from '../ButtonWithSpinner';

type INoSignatoryFoundSuggestionProps = {
  onYesClick: GeneralFunction;
  onNoClick: GeneralFunction;
};

const NoSignatoryFoundSuggestion: React.FC<INoSignatoryFoundSuggestionProps> = ({ onYesClick, onNoClick }) => {
  return (
    <div className='flex h-28 flex-col items-center justify-center gap-2'>
      <p className='m-0'>No signatory with the provided email found, add one now?</p>
      <div className='flex'>
        <ButtonWithSpinner
          className='!text-primary'
          color='#038fde'
          width='auto'
          buttonType='text'
          onClick={onYesClick}>
          Yes
        </ButtonWithSpinner>
        <ButtonWithSpinner className='!text-red' color='#E41E4D' width='auto' buttonType='text' onClick={onNoClick}>
          No
        </ButtonWithSpinner>
      </div>
    </div>
  );
};

export default NoSignatoryFoundSuggestion;
