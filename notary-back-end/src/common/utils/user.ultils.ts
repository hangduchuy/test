import type { UserEntity } from '@modules/user/user.entity';

export const sortNotaryByFavorite = (notaryEntities: UserEntity[], favoredNotaries: UserEntity[]): UserEntity[] => {
  if (favoredNotaries.length === 0) {
    return notaryEntities;
  }
  const filterNotary = notaryEntities.filter(
    (notary) => !favoredNotaries.some((notaryFavorite) => notaryFavorite.id === notary.id),
  );
  return [...favoredNotaries, ...filterNotary];
};

export const formatArrayNames = (names: string[]): string => {
  if (names.length === 1) {
    return names[0];
  }

  const last = names.pop(); // Last of names
  const formattedNames = names.join(', ');

  return `${formattedNames} and ${last}`;
};
