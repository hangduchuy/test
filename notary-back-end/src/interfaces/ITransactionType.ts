'use strict';

interface IBaseConfig {
  duration: number;
}

export interface IRONConfig extends IBaseConfig {
  [key: string]: any;
}

export interface IInPersonConfig extends IBaseConfig {
  [key: string]: any;
}

export interface ITransactionTypeConfigs {
  RON: IRONConfig;
  IN_PERSON: IInPersonConfig;
}
