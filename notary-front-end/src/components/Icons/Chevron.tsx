import React from 'react';

type IChevronProps = {
  color: string;
  direction: 'left' | 'right';
  className?: string;
};

const Chevron: React.FC<IChevronProps> = ({ color, direction, className }) => {
  const d =
    direction === 'left'
      ? 'M2.95758 0.557151C3.24296 0.274386 3.70566 0.274386 3.99104 0.557151C4.27642 0.839915 4.27642 1.29838 3.99104 1.58114L2.55906 3L3.99104 4.41886C4.27642 4.70163 4.27642 5.16009 3.99104 5.44286C3.70566 5.72562 3.24296 5.72562 2.95758 5.44286L1.00886 3.512C0.723481 3.22923 0.723481 2.77077 1.00886 2.48801L2.95758 0.557151Z'
      : 'M2.04242 5.44286C1.75704 5.72563 1.29434 5.72563 1.00896 5.44286C0.723577 5.1601 0.723577 4.70164 1.00896 4.41887L2.44094 3.00001L1.00896 1.58115C0.723577 1.29839 0.723577 0.839924 1.00896 0.55716C1.29434 0.274396 1.75704 0.274396 2.04242 0.55716L3.99114 2.48802C4.27652 2.77078 4.27652 3.22925 3.99114 3.51201L2.04242 5.44286Z';
  return (
    <svg className={className} width='5' height='6' viewBox='0 0 5 6' fill='none' xmlns='http://www.w3.org/2000/svg'>
      <path id='Vector' d={d} fill={color} />
    </svg>
  );
};

export default Chevron;
