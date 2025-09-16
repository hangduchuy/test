import type { DataLoaderService } from '@modules/dataloader/dataloader.service';

export type IDataLoaders = ReturnType<DataLoaderService['getLoaders']>;
