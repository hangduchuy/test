export enum MessageStatusEnum {
  UNREAD = 'UNREAD',
  READ = 'READ',
  REVOKED = 'REVOKED',
}

export interface IGetConversationsQueryParams {
  excludedUnreadUser?: string;
  chatRoomIdsFilter?: string;
  defaultOrder?: string;
  take?: string;
  skip?: string;
  select?: string;
  count?: string;
}

export const getConversationsBaseQuery = `
SELECT 
{{select}} 
{{count}} 
FROM (SELECT DISTINCT 
  "chatRoom"."id" AS "id",
  "chatRoom"."created_at" AS "createdAt", 
  "chatRoom"."updated_at" AS "updatedAt", 
  "chatRoom"."deleted_at" AS "deletedAt",
  (
    SELECT "message"."id" AS "id" 
    FROM "messages" "message" 
    WHERE 
      ( 
        "message"."chat_room_id" = "chatRoom"."id" 
        AND "message"."created_at" < COALESCE("chatRelation"."leftTime",NOW()) 
        OR "message"."created_at" = COALESCE("chatRelation"."leftTime",NOW()) 
      ) 
      AND ( "message"."deleted_at" IS NULL ) 
    ORDER BY "message"."created_at" DESC 
    LIMIT 1
  ) AS "lastMessage",
  (
    SELECT "message"."created_at" AS "createdAt" 
    FROM "messages" "message" 
    WHERE 
      ( 
        "message"."chat_room_id" = "chatRoom"."id" 
        AND "message"."created_at" < COALESCE("chatRelation"."leftTime",NOW()) 
        OR "message"."created_at" = COALESCE("chatRelation"."leftTime",NOW()) 
      ) 
      AND ( "message"."deleted_at" IS NULL ) 
    ORDER BY "message"."created_at" DESC 
    LIMIT 1
  ) AS "lastMessageCreatedAt",
  (COALESCE((
    SELECT COUNT(*) AS "cnt" 
    FROM "messages" "message" 
    WHERE 
      ( 
        "message"."chat_room_id" = "chatRoom"."id" 
        AND NOT "message"."from_id" = '{{excludedUnreadUser}}'
        AND "message"."status" = 'UNREAD' 
      ) 
      AND ( "message"."deleted_at" IS NULL ) 
    GROUP BY "message"."chat_room_id" 
    LIMIT 1), 
    0
  )) AS "unreadMessagesCount"
  
  FROM "chat_rooms" "chatRoom" 
  
  LEFT JOIN "chat_relations" "chatRelation" 
  ON "chatRelation"."chat_room_id"="chatRoom"."id" 
  AND "chatRelation"."user_id"='{{excludedUnreadUser}}'
  AND ("chatRelation"."deleted_at" IS NULL) 
  
  WHERE ( 
    "chatRoom"."id" IN('{{chatRoomIdsFilter}}')
  ) 
  AND ( "chatRoom"."deleted_at" IS NULL )
) "distinctAlias"
  
  {{defaultOrder}}
  {{take}}
  {{skip}}
`;

export const getConversationsSubQuery = {
  excludedUnreadUser: (userId: string): string => userId,
  chatRoomIdsFilter: (chatRoomIds: string[]): string => chatRoomIds.join("', '"),
  defaultOrder: 'ORDER BY COALESCE("distinctAlias"."lastMessageCreatedAt", "distinctAlias"."createdAt") DESC',
  take: (take: number): string => `LIMIT ${take}`,
  skip: (skip: number): string => `OFFSET ${skip}`,
  select: '*',
  count: 'COUNT (*) AS "cnt"',
};
