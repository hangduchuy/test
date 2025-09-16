import FakeProgressBar from 'components/FakeProgressBar';
import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import TransactionWizardSelectors from 'redux/transaction-wizard/transaction-wizard.selectors';
import { getRandomDurationInMs } from 'utils';

import type { ITransactionFormProps } from '../types';

const processingStatuses = ['Creating transaction...', 'Creating appointments...', 'Finalizing transaction...'];

const ProcessingIndicator: React.FC<ITransactionFormProps> = ({ step5Props: { allDone, isUploadingDocuments } }) => {
  const { reduxAppointments } = useSelector(TransactionWizardSelectors.getStep4);
  const [statusIndex, setStatusIndex] = useState(0);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (!isUploadingDocuments && !allDone) {
      interval = setInterval(() => {
        setStatusIndex((prevIndex) => {
          // offset === 3 => stuck at 'Creating transaction...', offset === 2 => "Creating appointments..."
          const offset = reduxAppointments.length === 0 ? 3 : 2;
          if (prevIndex < processingStatuses.length - offset) {
            return prevIndex + 1;
          }
          return prevIndex;
        });
      }, getRandomDurationInMs(1000, 2000));
    }

    if (allDone) {
      setStatusIndex(processingStatuses.length - 1);
    }

    return () => {
      clearInterval(interval);
    };
  }, [allDone, isUploadingDocuments, reduxAppointments.length]);

  const renderStatus = () => {
    if (allDone || !isUploadingDocuments) {
      return processingStatuses[statusIndex];
    }
      return 'Uploading Documents...';

  };

  return (
    <>
      <h2 className='border-b px-4 py-3 text-center'>Creating Transaction</h2>
      <div className='p-4'>
        <p className='m-0 text-center text-base italic'>{renderStatus()}</p>
        <FakeProgressBar className='!mx-0 !my-4 !px-4' done={allDone} />
        <p className='m-0 text-center text-base'>Please wait until the creation is finished.</p>
      </div>
    </>
  );
};

export default ProcessingIndicator;
