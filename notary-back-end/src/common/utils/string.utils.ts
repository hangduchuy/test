import parsePhoneNumber from 'libphonenumber-js';

export const normalizeString = (str: string): string => str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

function escapeRegExp(stringToGoIntoTheRegex: string) {
  // eslint-disable-next-line no-useless-escape
  return stringToGoIntoTheRegex.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
}

export function generateSQL<TData = any>(input: string, data: TData): string {
  let result = input;

  for (const key in data) {
    const value = data[key] as unknown as string;
    const stringToGoIntoTheRegex = escapeRegExp(key);
    const regex = new RegExp(`{{${stringToGoIntoTheRegex}}}`, 'g');
    result = result.replace(regex, value);
  }
  return result.replace(/\{\{[a-zA-Z0-9]+}}/g, '');
}

export function extractNumberFromString(str = ''): string {
  const parsedPhoneNumber = parsePhoneNumber(str);
  if (parsedPhoneNumber) {
    return parsedPhoneNumber.nationalNumber.replace(/[^0-9]/g, '');
  }
  return str.replace(/[^0-9]/g, '');
}
/**
 * This function is only useful for normal words and cannot cover for special words
 * @param word string
 * @param count how many
 * @returns plural of word
 */
export const pluralizeString = (word: string, count: number, uppercase = false): string => {
  const singularEndWith = ['s', 'ss', 'sh', 'ch', 'x', 'z'];
  let pluralizedWord = '';

  if (count <= 1) {
    pluralizedWord = word;
  }

  if (word.endsWith('y')) {
    pluralizedWord = `${word.slice(0, -1)}ies`;
  }

  if (singularEndWith.some((end) => word.endsWith(end))) {
    pluralizedWord = `${word}es`;
  }

  if (uppercase) {
    pluralizedWord = pluralizedWord.charAt(0).toUpperCase() + pluralizedWord.slice(1);
  }

  return pluralizedWord;
};
