import { AbstractEntity } from '@common/abstract.entity';
import { getRedisConfigs } from '@common/utils';
import { ApiResponse, Client, ClientOptions } from '@elastic/elasticsearch';
import { Injectable } from '@nestjs/common';
import Redis from 'ioredis';
import { MyConfigService } from 'src/myConfigService/myConfig.service';

import { combineSuggestionParts, ElasticSearchEntityFields, ISearchResultElement } from './utils';

class ElasticSearchEntity extends ElasticSearchEntityFields {}

interface ISearchResponse<T> {
  hits: {
    hits: ISearchResultElement<T>[];
  };
}

interface ISuggestionResponse<T> {
  suggest: {
    suggestions: {
      text: string;
      offset: number;
      length: number;
      options: (ISearchResultElement<T> & { text: string })[];
    }[];
  };
}

@Injectable()
export class ElasticsearchService {
  public readonly elsClient: Client;

  static instance: ElasticsearchService;

  constructor(private readonly myConfigService: MyConfigService) {
    this.elsClient = new Client(myConfigService.data.elasticsearch as ClientOptions);

    ElasticsearchService.instance = this;
  }

  /**
   * T => Entity\
   * V => Input\
   * R => Response
   * - Create document:
   *   * if exists: force update
   *   * if not exists: create new
   * @param cls ElasticSearchEntity\<T\>
   * @param data \<V\>
   * @returns ISearchResultElement\<R\>
   */
  async createDoc<V, R>(
    cls: ElasticSearchEntity,
    data: V & { id: string },
    options: {
      lastCreatedKey?: string;
      ignoreUpdate?: boolean;
    } = {},
  ): Promise<ISearchResultElement<R>> {
    const { elsExtraFields = [], elsIndex, elsSuggestionField, elsFullTextSearchField } = cls;
    const { elsExtraSuggestionFields, elsExtraFullTextSearchFields } = data as unknown as ElasticSearchEntity;

    let combinedSuggestionParts = combineSuggestionParts(((data as any)[elsSuggestionField] as string) || '');
    (elsExtraSuggestionFields || []).forEach((f) => {
      combinedSuggestionParts = combinedSuggestionParts.concat(
        f.extract ? f.extract(data) : combineSuggestionParts((data as any)[f.field]),
      );
    });

    const extraFullTextSearch = (elsExtraFullTextSearchFields || [])
      .map((f) => (f.extract ? f.extract(data) : (data as any)[f.field]))
      .join(' ');

    const createdPayload = elsExtraFields.reduce<Record<string, any>>(
      (p, c) => ({ ...p, [c.key]: (data as any)[c.key] }),
      {
        __suggest: combinedSuggestionParts,
        __fullText: `${(data as any)[elsFullTextSearchField] || ''} ${extraFullTextSearch}`,
      },
    );
    const { body: isExist } = await this.elsClient.exists({ index: elsIndex, id: data.id });
    if (isExist) {
      if (!!options?.ignoreUpdate === false) {
        await this.elsClient.update<ISearchResultElement<R>>({
          index: elsIndex,
          body: { doc: createdPayload, doc_as_upsert: true },
          id: data.id,
        });
      }
    } else {
      await this.elsClient.create<ISearchResultElement<R>>({
        index: elsIndex,
        body: createdPayload,
        id: data.id,
      });
    }
    if (options?.lastCreatedKey) {
      const redisConn = new Redis(getRedisConfigs());
      await redisConn.set(options?.lastCreatedKey, (data as any).createdAt.toISOString());
      redisConn.disconnect();
    }
    return (await this.elsClient.get<ISearchResultElement<R>>({ index: elsIndex, id: data.id })).body;
  }

  async deleteDoc<V>(
    cls: ElasticSearchEntity,
    data: V & { id: string },
  ): Promise<ApiResponse<Record<string, any>, unknown>> {
    return this.elsClient.delete({ index: cls.elsIndex, id: data.id });
  }

  async createIndex(cls: ElasticSearchEntity): Promise<void> {
    const { elsExtraFields, elsIndex } = cls;
    const { body: isExisted } = await this.elsClient.indices.exists({ index: elsIndex });
    if (!isExisted) {
      const properties = elsExtraFields.reduce<Record<string, any>>((p, c) => ({ ...p, [c.key]: { type: c.type } }), {
        __suggest: {
          type: 'completion',
        },
        __fullText: {
          type: 'text',
          analyzer: 'custom_analyzer',
        },
      });
      // ========== create entity index ==========
      await this.elsClient.indices.create({
        index: elsIndex,
        body: {
          settings: {
            analysis: {
              analyzer: {
                custom_analyzer: {
                  type: 'custom',
                  tokenizer: 'standard',
                  char_filter: ['html_strip'],
                  filter: [
                    'lowercase',
                    'asciifolding',
                    'stop',
                    'apostrophe',
                    'keyword_repeat',
                    'stemmer',
                    'trim',
                    'unique',
                    'word_delimiter',
                  ],
                },
              },
            },
          },
          mappings: {
            properties,
          },
        },
      });
    }
  }

  async deleteIndex(cls: ElasticSearchEntity): Promise<void> {
    const { elsIndex } = cls;
    const { body: isExisted } = await this.elsClient.indices.exists({ index: elsIndex });
    if (isExisted) {
      await this.elsClient.indices.delete({ index: elsIndex });
    }
  }

  async searchEntitySuggestion(
    searchScope: ElasticSearchEntity[],
    prefix: string,
    options?: { take?: number; fuzziness?: number; skip_duplicates?: boolean },
  ): Promise<ISuggestionResponse<any>> {
    return (
      await this.elsClient.search<ISuggestionResponse<any>>({
        index: searchScope.map((scope) => scope.elsIndex),
        body: {
          suggest: {
            suggestions: {
              prefix,
              completion: {
                field: '__suggest',
                skip_duplicates: options?.skip_duplicates || true,
                fuzzy: {
                  fuzziness: options?.fuzziness || 1,
                },
                size: options?.take || 10,
              },
            },
          },
        },
      })
    ).body;
  }

  /**
   * Full-text search entities in ES database
   * @param clses Entity[]
   * @param text text to search
   * @param extraFilters extra search filters ref: https://www.elastic.co/guide/en/elasticsearch/reference/current/query-dsl-bool-query.html
   * @returns \{ [Entity-elsIndex]: [...ISearchResultElement<Entity>] }
   */
  async searchFullTextDocs(
    clses: ElasticSearchEntity[],
    text: string,
    extraFilters: Record<string, any>[] = [],
  ): Promise<Record<string, ISearchResultElement<any>[]>> {
    const indices = clses.map((cls) => cls.elsIndex);

    // try to search with suggestion prefix first
    if (extraFilters.length === 0) {
      const { suggest: suggestionEntities } = await this.searchEntitySuggestion(clses, text, {
        take: 50,
        fuzziness: 0,
        skip_duplicates: true,
      });

      if (suggestionEntities?.suggestions[0]?.options.length > 0) {
        if (indices.length === 1) {
          return { [clses[0].elsIndex]: suggestionEntities.suggestions[0].options };
        }
        return suggestionEntities.suggestions[0].options.reduce(
          (p, c) => {
            (p as any)[c._index].push(c);
            return p;
          },
          clses.reduce((p, c) => ({ ...p, [c.elsIndex]: [] }), {}),
        );
      }
    }

    // attempt to search full text if search with suggestion prefix return empty results
    const { body } = await this.elsClient.search<ISearchResponse<any>>({
      index: indices,
      body: {
        query: {
          bool: {
            must: [...extraFilters],
            should: [
              {
                match_bool_prefix: {
                  __fullText: text,
                },
              },
            ],
            ...(extraFilters.length === 0 && { minimum_should_match: 1 }),
          },
        },
      },
    });
    if (indices.length === 1) {
      return { [clses[0].elsIndex]: body.hits.hits };
    }
    return body.hits.hits.reduce(
      (p, c) => {
        (p as any)[c._index].push(c);
        return p;
      },
      clses.reduce((p, c) => ({ ...p, [c.elsIndex]: [] }), {}),
    );
  }

  async searchSuggestion(
    searchScope: ElasticSearchEntity[],
    prefix: string,
    options?: { take?: number; fuzziness?: number },
  ): Promise<string[]> {
    const {
      suggest: { suggestions },
    } = await this.searchEntitySuggestion(searchScope, prefix, options);
    return suggestions[0].options?.map((opp) => opp.text) || [];
  }

  /**
   * Combine original filter ids and search query ids
   * - Result = {originalFilterIds} & {searchQueryIds}
   * @param searchScope Entity[]
   * @param originalFilterIds { [Entity-elsIndex]: [...ids] }
   * @param query string
   * @param extraFilters Elasticsearch filter ref:https://www.elastic.co/guide/en/elasticsearch/reference/current/query-dsl-bool-query.html
   * @returns \{ [Entity-elsIndex]: [...ids] }
   */
  async combineFilterIds(
    searchScope: ElasticSearchEntity[],
    originalFilterIds: Record<string, string[]>,
    query: string,
    extraFilters?: Record<string, any>[],
  ): Promise<Record<string, string[]>> {
    // combine filter ids
    /* example
    {
      locations: ['id abc','id xyz'],
      users: [],
      ...
    }
    */
    const idsFilter: Record<string, string[]> = {};

    // get query filter ids
    const idsFilterQuery: Record<string, string[]> = {};
    // start using els to search fulltext all docs in searchScope
    const searchResults = await this.searchFullTextDocs(searchScope, query, extraFilters);
    searchScope.forEach((scope) => {
      idsFilterQuery[scope.elsIndex] = searchResults[scope.elsIndex].map((r) => r._id);

      if (originalFilterIds[scope.elsIndex]) {
        // if require combine with original filter ids
        idsFilter[scope.elsIndex] = originalFilterIds[scope.elsIndex].filter((originalFilterId) =>
          idsFilterQuery[scope.elsIndex].some((id) => id === originalFilterId),
        );
      } else {
        idsFilter[scope.elsIndex] = idsFilterQuery[scope.elsIndex];
      }
    });

    return idsFilter;
  }

  async search<T extends AbstractEntity>(query: Record<string, unknown>): Promise<ISearchResultElement<unknown>[]> {
    const { body } = await this.elsClient.search<ISearchResponse<T>>(query);
    return body.hits.hits;
  }
}
