import type { CSSProperties } from 'react';
import React from 'react';

interface LogoProps {
  alt?: string;
  style?: CSSProperties;
  className?: string;
  whiteLogo?: boolean;
}

const Logo: React.FC<LogoProps> = ({ alt = 'app-logo', style = {}, className, whiteLogo }) => (
  // eslint-disable-next-line import/no-dynamic-require
  <img
    className={className}
    alt={alt}
    src={whiteLogo ? '/assets/images/sidebar-logo.svg' : '/assets/images/logo.svg'}
    style={style}
  />
);

export default Logo;
