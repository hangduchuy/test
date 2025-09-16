import type { styled as originalStyled } from 'styled-components';

declare module 'twin.macro' {
  export const styled: typeof originalStyled
}
