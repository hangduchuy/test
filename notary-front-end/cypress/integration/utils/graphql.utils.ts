// eslint-disable-next-line import/no-extraneous-dependencies
import { CyHttpMessages } from 'cypress/types/net-stubbing';
import { get } from 'lodash';

import { GeneralAlias } from '../constants/alias.constants';
import { Fixture } from '../constants/fixture.constants';
import { GRAPHQL_ROUTE } from '../constants/general.constants';
import { User } from '../constants/user.constants';
import { convertToAlias, userFixture } from './general';

export const hasOperationName = (
  req: CyHttpMessages.IncomingHttpRequest | CyHttpMessages.IncomingRequest,
  operationName: string,
): boolean => {
  const { body } = req;
  return body.operationName === operationName;
};
// Alias query if operationName matches
export const aliasQuery = (
  req: CyHttpMessages.IncomingHttpRequest | CyHttpMessages.IncomingRequest,
  operationName: string,
  alias?: string,
  // reqPayload?: Record<string, any>,
): void => {
  if (hasOperationName(req, operationName)) {
    // if (reqPayload && Object.keys(reqPayload).some((key) => reqPayload[key] !== req.body.operationName[key]))
    //   throw new Error("Request Payload Variable doesn't match");
    req.alias = alias || `${operationName}Query`;
  }
};

// Alias mutation if operationName matches
export const aliasMutation = (
  req: CyHttpMessages.IncomingHttpRequest,
  operationName: string,
  alias?: string,
  // reqPayload?: Record<string, any>,
): void => {
  if (hasOperationName(req, operationName)) {
    // if (
    //   reqPayload &&
    //   req.body.operationName.variables &&
    //   Object.keys(reqPayload).some((key) => reqPayload[key] !== req.body.operationName.variables[key])
    // )
    //   throw new Error("Request Payload Variable doesn't match");
    req.alias = alias || `${operationName}Mutation`;
  }
};

export const interceptGraphQLToGetAlias = ({
  name,
  alias,
  reqPayload,
  type = 'query',
  stub,
  pauseAfterFirstReply = false,
}: Cypress.IInterceptGraphQLToGetAlias): void => {
  let hasReplied = false;
  cy.intercept('POST', GRAPHQL_ROUTE, (req) => {
    let requestMatch = true;
    if (reqPayload && Object.keys(reqPayload).some((k) => get(req, ['body', 'variables', k]) !== reqPayload[k])) {
      requestMatch = false;
      // throw new Error("Request payload doesn't match");
    }
    if (!requestMatch) return;
    if (type === 'query') {
      aliasQuery(req, name, alias);
    } else {
      aliasMutation(req, name, alias);
    }
    if (stub && (!pauseAfterFirstReply || (pauseAfterFirstReply && !hasReplied))) {
      req.reply(stub);
      hasReplied = true;
    } else {
      req.continue();
    }
  });
};

export const loginWithFixture = ({
  user,
  role,
  pauseAfterFirstReply = false,
}: {
  user: { email: string; password: string };
  role: User;
  pauseAfterFirstReply?: boolean;
}): void => {
  const [employeeFixture, getUserFixture] = userFixture(role);

  cy.mockGraphql({
    operationName: GeneralAlias.GET_USER,
    fixtureName: getUserFixture,
    pauseAfterFirstReply,
  });
  cy.login(user, employeeFixture);
  cy.wait(convertToAlias(GeneralAlias.GET_USER));
};

export const mockCommonGraphql = (): void => {
  cy.mockGraphql({
    operationName: GeneralAlias.CHAT_ROOM,
    fixtureName: Fixture.CHAT,
  });
  cy.mockGraphql({
    operationName: GeneralAlias.NOTIFICATION,
    fixtureName: Fixture.NOTIFICATION,
  });

  cy.mockGraphql({
    operationName: GeneralAlias.GET_MESSAGES,
    fixtureName: Fixture.MESSAGES,
  });
};
export const mockLocationGraphql = (): void => {
  cy.mockGraphql({
    operationName: GeneralAlias.FIND_LOCATION,
    fixtureName: Fixture.LOCATION,
  });
};
