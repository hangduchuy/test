import type { CodegenConfig } from '@graphql-codegen/cli';
import * as dotenv from 'dotenv';

dotenv.config({
  path: '.env.development',
});

const GENERATED_PATH = 'src/services/graphql/_generated_/hooks-types.ts';

const config: CodegenConfig = {
  overwrite: true,
  schema: import.meta.env.VITE_BACKEND_GRAPHQL_URL,
  documents: [
    'src/**/*.{graphql,gql}', // get graphql from these files
    `!${GENERATED_PATH}`, // ignore this
  ],
  generates: {
    [GENERATED_PATH]: {
      plugins: ['typescript', 'typescript-operations', 'typescript-react-apollo'],
    },
  },
  config: {
    namingConvention: {
      transformUnderscore: true,
      enumValues: 'change-case-all#upperCase',
    },
    typesPrefix: 'I',
    enumPrefix: false,
    skipTypename: true,
    maybeValue: 'T',
    scalars: {
      DateTime: 'string',
      JSONObject: '{ [key: string]: any }',
    },
  },
  hooks: {
    afterOneFileWrite: ['prettier --write'],
  },
  ignoreNoDocuments: true,
};

export default config;
