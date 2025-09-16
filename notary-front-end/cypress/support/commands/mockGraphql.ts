import { GRAPHQL_ROUTE } from '../../integration/constants/general.constants';

const mockGraphql = ({
  operationName,
  fixtureName,
  alias,
  pauseAfterFirstReply = false,
}: {
  operationName: string;
  fixtureName: string;
  alias?: string;
  pauseAfterFirstReply?: boolean;
}) => {
  let hasReplied = false;
  cy.intercept('POST', GRAPHQL_ROUTE, (req) => {
    if (req.body.operationName === operationName) {
      if (pauseAfterFirstReply && hasReplied) {
        // Allow the request to continue its normal behavior after the first reply
        req.continue();
      } else {
        req.reply({ fixture: fixtureName });
        hasReplied = true;
      }
    }
  }).as(alias || operationName);
};
Cypress.Commands.add('mockGraphql', mockGraphql);
