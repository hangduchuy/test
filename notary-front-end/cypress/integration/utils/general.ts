import { User } from '../constants/user.constants';

/* eslint-disable no-plusplus */
const getRandomNumber = (min = 5, max = 10, round = false) =>
  round ? Math.round(Math.random() * (max - min) + min) : Math.random() * (max - min) + min;

export const MockString = (length = 10, isEmail?: boolean) => {
  const res = [];
  for (let i = 0; i < length; i++) {
    const isUppercase = Math.random() > 0.5;
    let randomString = String.fromCharCode(getRandomNumber(65, 89));
    if (!isUppercase) randomString = randomString.toLowerCase();
    res.push(randomString);
  }
  return isEmail ? `${res}@mail.com` : res;
};

export const MockNumber = (length = 1) => {
  const res = [];
  for (let i = 0; i < length; i++) {
    res.push(getRandomNumber(0, 9));
  }
  return res;
};

export const randomImageLink = () => {
  const index = getRandomNumber(0, 5, true);
  const links = [
    'https://i.ytimg.com/vi/2RPD2CbqGts/hqdefault.jpg',
    'https://cdn.dribbble.com/users/518045/screenshots/15345672/media/075eef3d9b40a163b5bc5b62b92f5a96.png?compress=1&resize=400x300',
    'https://cdn.dribbble.com/users/823181/screenshots/14498580/media/4f14d5e35decc89be2bd53d37c3ec0e6.png?compress=1&resize=400x300',
    'https://cdn.dribbble.com/users/2421047/screenshots/14125970/media/ff1fcf66cb49a433bf704287f9cb629e.png?compress=1&resize=400x300',
    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSVZHKyCcbu2Ax787L97_3rCStDYqXTCzpalK0nKKKsEkNVDf9q1yknAaWQuLo2CDBNiVI&usqp=CAU',
  ];
  return links[index];
};

export const userFixture = (user: User): string[] => [`user/${user}/${user}`, `user/${user}/getUser`];

export const convertToAlias = (name: string, suffix?: 'Query' | 'Mutation'): string => `@${name}${suffix || ''}`;
