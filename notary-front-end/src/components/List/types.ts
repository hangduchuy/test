export interface IListDataProps {
  image: string;
  name: string;
  description?: string;
}

export interface IListProps {
  data: IListDataProps[];
}
