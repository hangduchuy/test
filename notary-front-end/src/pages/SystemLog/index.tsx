/* eslint-disable no-case-declarations */
import { Table } from 'antd';
import BaseStructure from 'components/BaseStructure';
import ROUTES from 'constants/route';
import { useRoutesDisplayValues } from 'hooks/useRoutesDisplayValues';
import moment from 'moment';
import React, { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import AuthSelectors from 'redux/auth/auth.selectors';
import type { IDocumentLog } from 'types/documentLog';
import { DocDirection } from 'types/documentLog';

import ApiEndpoint from '../../services/api/apiEndpoint';

// Time in ms
const STALE_TIME = 200;

const SystemLog: React.FC = () => {
  const token = useSelector(AuthSelectors.getAccessToken);
  const currentLogs = useRef<IDocumentLog[]>([]);
  const updateLength = useRef(0);
  const lastUpdatedTime = useRef(new Date().getTime());
  const [logs, setLogs] = useState<IDocumentLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const logEvent = new EventSource(`${import.meta.env.VITE_BACKEND_URL}${ApiEndpoint.documentLog}?token=${token}`);
    let intervalSetState: NodeJS.Timeout;

    const onMsgArrive = (data: IDocumentLog) => {
      currentLogs.current = [data, ...currentLogs.current];
      lastUpdatedTime.current = new Date().getTime();
    };

    const updateLogs = () => {
      const currentTime = new Date().getTime();
      const isLogsStale = currentTime - lastUpdatedTime.current > STALE_TIME;
      const hasLogsChanged = currentLogs.current.length !== updateLength.current;

      if (loading) {
        setLoading(false);
      }

      const shouldUpdate = isLogsStale && hasLogsChanged;
      if (!shouldUpdate) return;

      const newLogs = JSON.parse(JSON.stringify(currentLogs.current)) as IDocumentLog[];
      setLogs(newLogs);
      updateLength.current = newLogs.length;
    };

    logEvent.onopen = () => {
      intervalSetState = setInterval(() => updateLogs(), 1000);
    };
    logEvent.onmessage = (event) => onMsgArrive(JSON.parse(event.data));
    logEvent.onerror = () => logEvent.close();

    return () => {
      logEvent.close();
      clearInterval(intervalSetState);
    };
  }, []);

  const columns = [
    {
      title: 'Time',
      dataIndex: 'time',
      key: 'time',
    },
    {
      title: 'Message',
      dataIndex: 'message',
      key: 'message',
    },
    {
      title: 'Transaction',
      dataIndex: 'transaction',
      key: 'transaction',
      render: ({ transactionRef, transactionId }: { transactionRef: string; transactionId: string }) =>
        transactionId && (
          <a
            target='blank'
            href={`http${
              import.meta.env.NODE_ENV === 'production' || (import.meta.env.NODE_ENV as string) === 'staging' ? 's' : ''
            }://${window.location.host}/transaction/${transactionId}`}>
            {transactionRef}
          </a>
        ),
    },
  ];

  const dataSource = logs.map((log) => {
    const logTime = moment(log.createdAt.toString());
    return {
      key: log.id,
      time: logTime.format('ddd, MMM D, YYYY | HH:MM'),
      message: log.details.message
        ? log.details.message
        : `${log.details.email} ${log.details.direction === DocDirection.DOWNLOAD ? 'downloaded' : 'uploaded'} ${
            log.details.name
          }`,
      transaction: log.details,
    };
  });

  const routeDisplayValue = useRoutesDisplayValues()[ROUTES.SYSTEM_LOG];

  return (
    <BaseStructure header={routeDisplayValue.text} headerIconName={routeDisplayValue.iconClass}>
      <Table dataSource={dataSource} columns={columns} pagination={false} style={{ width: '100%' }} loading={loading} />
    </BaseStructure>
  );
};

export default SystemLog;
