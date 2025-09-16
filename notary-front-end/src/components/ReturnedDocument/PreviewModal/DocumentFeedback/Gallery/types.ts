export type FileLinkGenerator = {
  // undefined is any other types, due to the type definition of the file
  type: 'image' | undefined;
  id: string;
  name: string;
};
export interface ISlide {
  type?: 'image' | undefined;
  src: string;
}

export interface IImageSlide extends ISlide {
  width: number;
  height: number;
}
