function changeCurrentUrlQuery(userAccount: { email: string; password: string }, query: Record<string, string>): void {
  cy.url().then((url) => {
    cy.visit({ url: url.toString(), qs: query });
    // cy.login(userAccount);
  });
}

Cypress.Commands.add('changeCurrentUrlQuery', changeCurrentUrlQuery);
