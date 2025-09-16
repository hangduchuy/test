import { Progress } from 'antd';
import type { FC } from 'react';
import React, { useEffect, useState } from 'react';

type IFakeProgressBarProps = {
  done: boolean;
  className?: string;
};

const FakeProgressBar: FC<IFakeProgressBarProps> = ({ done, className }) => {
  const [percentage, setPercentage] = useState(0);

  useEffect(() => {
    if (done) {
      setPercentage(100);
    }
  }, [done]);

  useEffect(() => {
    let id: NodeJS.Timeout;
    const updatePercentage = () => {
      if (done) {
        setPercentage(100);
      } else {
        const randomIncrement = Math.random() * 10;
        setPercentage((prevPercentage) => {
          const STUCK_THRESHOLD = 90;
          const newPercentage = prevPercentage + randomIncrement;
          return newPercentage >= STUCK_THRESHOLD ? STUCK_THRESHOLD : newPercentage;
        });
      }

      const randomInterval = 500 + Math.random() * 500;
      id = setTimeout(updatePercentage, randomInterval);
    };

    updatePercentage();

    return () => {
      clearTimeout(id);
    };
  }, [done]);

  return <Progress className={className} percent={percentage} status='active' showInfo={false} />;
};

export default FakeProgressBar;
