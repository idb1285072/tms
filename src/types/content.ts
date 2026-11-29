import { z } from 'zod';

export const SubjectSchema = z.enum(['ict', 'grammar', 'math', 'exam']);
export type Subject = z.infer<typeof SubjectSchema>;

export const PackMetaSchema = z.object({
  id: z.string().min(1),
  path: z.string().min(1),
  subject: SubjectSchema,
  chapter: z.number().int().positive(),
  title: z.string().min(1),
  version: z.string().min(1),
  sha256: z.string().min(16),
  size_bytes: z.number().int().nonnegative(),
});
export type PackMeta = z.infer<typeof PackMetaSchema>;

export const ManifestSchema = z.object({
  version: z.number().int().positive(),
  packs: z.array(PackMetaSchema),
});
export type Manifest = z.infer<typeof ManifestSchema>;

export const QuestionTypeSchema = z.enum(['mcq', 'fill', 'transform', 'code', 'math']);
export type QuestionType = z.infer<typeof QuestionTypeSchema>;

export const QuestionItemSchema = z.object({
  id: z.string().min(1),
  type: QuestionTypeSchema,
  prompt: z.string().min(1),
  options: z.array(z.string()).optional(),
  starterCode: z.string().optional(),
  answer: z.string().min(1),
  hints: z.array(z.string()).default([]),
  tags: z.array(z.string()).default([]),
});
export type QuestionItem = z.infer<typeof QuestionItemSchema>;

export const ContentPackSchema = z.object({
  id: z.string().min(1),
  subject: SubjectSchema,
  chapter: z.number().int().positive(),
  title: z.string().min(1),
  version: z.string().min(1),
  questions: z.array(QuestionItemSchema),
});
export type ContentPack = z.infer<typeof ContentPackSchema>;

export const StoredPackRecordSchema = z.object({
  meta: PackMetaSchema,
  pack: ContentPackSchema,
  downloadedAt: z.string(),
});
export type StoredPackRecord = z.infer<typeof StoredPackRecordSchema>;

export const SyncEventTypeSchema = z.enum([
  'exam_attempt',
  'drill_complete',
  'lab_complete',
  'hint_used',
]);
export type SyncEventType = z.infer<typeof SyncEventTypeSchema>;

export const SyncQueueItemSchema = z.object({
  idempotency_key: z.string().uuid(),
  user_id: z.string().uuid(),
  device_id: z.string().min(1),
  pack_id: z.string().min(1),
  event_type: SyncEventTypeSchema,
  payload: z.record(z.unknown()),
  client_created_at: z.string(),
});
export type SyncQueueItem = z.infer<typeof SyncQueueItemSchema>;
