import React, { memo, useState } from 'react';
import { shortenString } from 'utils';

const DEFAULT_TEXT_LENGTH = 200;

const TextReadMore: React.FC<{ text: string; maxLength?: number }> = ({ text, maxLength }) => {
  const [isReadMore, setIsReadMore] = useState<boolean>(true);

  return (
    <>
      {isReadMore ? shortenString(text, maxLength || DEFAULT_TEXT_LENGTH) : text}
      {text?.length > DEFAULT_TEXT_LENGTH && (
        <span
          onClick={() => {
            setIsReadMore(!isReadMore);
          }}
          className='text-primary-color hover:cursor-pointer'>
          {isReadMore ? '...Read more' : '  Show less'}
        </span>
      )}
    </>
  );
};

export default memo(TextReadMore);
