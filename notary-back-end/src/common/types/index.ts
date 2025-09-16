export * from './loader.type';
export * from './notification.type';
export * from './sort.type';
export type DeepRequired<T extends Record<string, any>> = {
  [K in keyof T]-?: NonNullable<T[K]> extends object ? DeepRequired<T[K]> : NonNullable<T[K]>;
};
