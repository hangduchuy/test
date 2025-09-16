import type React from 'react';

export interface IAuthContainerProps {
  children: React.ReactNode;
  className?: string;
  header?: {
    title?: string;
    content?: string;
  };
}
