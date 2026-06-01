import { appSchema, tableSchema } from '@nozbe/watermelondb';

export const schema = appSchema({
  version: 1,
  tables: [
    tableSchema({
      name: 'children',
      columns: [
        { name: 'server_id', type: 'string', isOptional: true },
        { name: 'nickname', type: 'string' },
        { name: 'birth_date', type: 'number' },
        { name: 'avatar', type: 'string', isOptional: true },
        { name: 'parent_id', type: 'string' },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),
    tableSchema({
      name: 'lessons',
      columns: [
        { name: 'server_id', type: 'string', isOptional: true },
        { name: 'title', type: 'string' },
        { name: 'description', type: 'string', isOptional: true },
        { name: 'subject_id', type: 'string' },
        { name: 'grade', type: 'string' },
        { name: 'duration', type: 'number' },
        { name: 'content_url', type: 'string', isOptional: true },
        { name: 'thumbnail_url', type: 'string', isOptional: true },
        { name: 'order_index', type: 'number' },
        { name: 'created_at', type: 'number' },
      ],
    }),
    tableSchema({
      name: 'progress',
      columns: [
        { name: 'child_id', type: 'string' },
        { name: 'lesson_id', type: 'string', isOptional: true },
        { name: 'event_type', type: 'string' },
        { name: 'data', type: 'string' },
        { name: 'timestamp', type: 'number' },
        { name: 'synced', type: 'boolean' },
      ],
    }),
    tableSchema({
      name: 'checkins',
      columns: [
        { name: 'child_id', type: 'string' },
        { name: 'feeling_id', type: 'string' },
        { name: 'note', type: 'string', isOptional: true },
        { name: 'created_at', type: 'number' },
        { name: 'synced', type: 'boolean' },
      ],
    }),
    tableSchema({
      name: 'rewards',
      columns: [
        { name: 'child_id', type: 'string' },
        { name: 'balance', type: 'number' },
        { name: 'activity_type', type: 'string', isOptional: true },
        { name: 'duration', type: 'number', isOptional: true },
        { name: 'timestamp', type: 'number' },
        { name: 'synced', type: 'boolean' },
      ],
    }),
    tableSchema({
      name: 'content_cache',
      columns: [
        { name: 'content_id', type: 'string' },
        { name: 'content_type', type: 'string' },
        { name: 'data', type: 'string' },
        { name: 'cached_at', type: 'number' },
        { name: 'expires_at', type: 'number' },
      ],
    }),
  ],
});

export const migrations = [];
