import { DocumentFileType } from 'constants/file';
import { getEncryptedFilesLinks } from 'utils';

import type { FileLinkGenerator, IImageSlide, ISlide } from './types';

export const getImageSize = async (url: string): Promise<{ width: number; height: number }> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.width, height: img.height });
    };
    img.onerror = reject;
    img.src = url;
  });

export const getImageProperties = async ({ src, type }: ISlide): Promise<IImageSlide> => {
  const { width, height } = await getImageSize(src);
  return { type, src, width, height };
};

type GetImageProperties = (imageUrls: string[]) => Promise<IImageSlide[]>;
export const getImagesProperties: GetImageProperties = async (imageUrls) =>
  Promise.all(
    imageUrls.map(async (src) => {
      const { width, height } = await getImageSize(src);
      return {
        type: 'image',
        src,
        width,
        height,
      };
    }),
  );

export const getFilesLinkInfo: (filesLinkGenerators: FileLinkGenerator[]) => Promise<ISlide[]> = async (
  filesLinkGenerators,
) => {
  const filesInfoPromises = filesLinkGenerators.map((info) =>
    getEncryptedFilesLinks(info.id, info.name, DocumentFileType.RETURNED_DOCUMENT).then(({ viewUrl }) => ({
      type: info.type,
      src: viewUrl,
    })),
  );
  return Promise.all(filesInfoPromises);
};
