import './style.css';

import { Image } from 'antd';
import Spinner from 'components/Spinner';
import type { FC } from 'react';
import React, { useEffect, useState } from 'react';
import type { IFile } from 'types/file';

import { StyledGallery, StyledSpinnerWrapper } from './styled';
import type { ISlide } from './types';

const LoadingIndicator: React.FC = () => (
  <StyledSpinnerWrapper>
    <Spinner />
  </StyledSpinnerWrapper>
);

interface IGalleryProps {
  files: IFile[];
}

const Gallery: FC<IGalleryProps> = ({ files }) => {
  const [slides, setSlides] = useState<ISlide[]>([]);

  useEffect(() => {
    const result = files.map(
      (file): ISlide => {
        if (file.type?.includes('image') || false) {
          return { type: 'image', src: file.pipeFrom };
        }
        return { type: undefined, src: file.pipeFrom };
      },
    );
    setSlides(result);
  }, [files]);

  return (
    <StyledGallery>
      <Image.PreviewGroup>
        {slides.map((slide) => (
          <Image key={slide.src} src={slide.src} width={100} height={100} placeholder={<LoadingIndicator />} />
        ))}
      </Image.PreviewGroup>
    </StyledGallery>
  );
};

export default Gallery;
