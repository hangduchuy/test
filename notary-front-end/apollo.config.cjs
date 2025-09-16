// const BACKEND_URL = "http://localhost:3001"
const BACKEND_URL = 'https://p94br4xv-3001.asse.devtunnels.m';
module.exports = {
  client: {
    service: {
      name: 'notary-graphql',
      url: `${BACKEND_URL}/graphql`,
    },
    includes: ['./src/**/*.gql'],
    excludes: ['./src/**/_generated_/**'],
  },
};
