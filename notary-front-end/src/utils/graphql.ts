import type { DocumentNode } from 'graphql';

interface FragmentDefinition {
  kind: string;
  name: {
    kind: string;
    value: string;
  };
}

interface GraphQLFragment extends Omit<DocumentNode, 'definitions'> {
  definitions: FragmentDefinition[];
}

/**
 *
 * @param {DocumentNode} fragments The output of `gql` function from `apollo/client`, the last declaration **MUST** be a fragment.
 * @returns {string} The last fragment name in the fragment array with the spread operator as a string.
 * @example spreadFragment(CONTACTS_FRAGMENT) // returns '...contactsFragment'
 */
export const spreadFragment = (fragments: DocumentNode): string => {
  const totalFragments = fragments.definitions.length;
  const lastFragmentName = (fragments as GraphQLFragment).definitions[totalFragments - 1]?.name?.value;
  if (!lastFragmentName) {
    throw new Error('Last element is not a fragment');
  }
  return `...${lastFragmentName}`;
};
