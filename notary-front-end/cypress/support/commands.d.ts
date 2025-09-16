declare namespace Cypress {
  export interface IInterceptGraphQLToGetAlias {
    name: string;
    reqPayload?: Record<string, string | number>;
    alias?: string;
    type?: 'query' | 'mutation';
    stub?: StaticResponse;
    pauseAfterFirstReply?: boolean;
  }
  export interface IFastTestModalFormProps extends IInterceptGraphQLToGetAlias {
    inputs: Record<string, any>;
    wrapper?: string;
    confirmButtonClassName?: string;
    requireAllInput?: boolean;
    fixture: string | undefined;
  }

  interface Chainable {
    login(data: { email: string; password: string }, fixture?: string): void;
    logout(): void;
    changeCurrentUrlQuery(userAccount: { email: string; password: string }, query: Record<string, string>): void;
    checkInputLabels(labels: string[], container?: string): void;
    checkIfContainValues(labels: string[], container?: string): void;
    fastInputToFields(inputs: Record<string, any>, wrapperClassName?: string, requireAllInput?: boolean): void;
    fastTestModalForm(props: IFastTestModalFormProps): void;
    mockGraphql({
      fixtureName,
      alias,
      input,
      pauseAfterFirstReply,
    }: {
      operationName: string;
      fixtureName: string;
      alias?: string;
      input?: Record<string | string[]>;
      pauseAfterFirstReply?: boolean;
    }): void;
  }
}
