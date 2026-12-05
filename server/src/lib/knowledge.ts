// Legal knowledge base loader and retrieval (SDS §8.1).
// Curated markdown entries in server/knowledge/legal/ with front matter. Only entries with
// `status: IN_FORCE` are ever retrievable (and therefore citable). Retrieval is simple keyword/tag
// scoring over the small curated set; no vector database.
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';

const KNOWLEDGE_DIR = path.resolve(__dirname, '../../knowledge/legal');

const entrySchema = z.object({
  id: z.string().min(1),
  instrument: z.string(),
  article: z.string(),
  summaryPlain: z.string(),
  sourceUrl: z.string(),
  status: z.enum(['IN_FORCE', 'NEEDS_VERIFICATION']),
  lastVerified: z.string(),
  tags: z.array(z.string()).default([]),
});

export type LegalEntry = z.infer<typeof entrySchema> & { body: string };

/** Minimal front-matter parser: `key: value`, quoted strings and inline `[a, b]` lists. */
export function parseFrontMatter(text: string): { data: Record<string, unknown>; body: string } | null {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  if (!match) return null;
  const data: Record<string, unknown> = {};
  for (const raw of match[1].split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx <= 0) continue;
    const key = line.slice(0, idx).trim();
    const value = line.slice(idx + 1).trim();
    data[key] = parseScalarOrList(value);
  }
  return { data, body: match[2].trim() };
}

function unquote(v: string): string {
  const t = v.trim();
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) return t.slice(1, -1);
  return t;
}

function parseScalarOrList(value: string): string | string[] {
  if (value.startsWith('[') && value.endsWith(']')) {
    const inner = value.slice(1, -1).trim();
    return inner ? inner.split(',').map(unquote).filter(Boolean) : [];
  }
  return unquote(value);
}

let cache: LegalEntry[] | null = null;

export function loadLegalEntries(dir = KNOWLEDGE_DIR): LegalEntry[] {
  const entries: LegalEntry[] = [];
  if (!fs.existsSync(dir)) return entries;
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort()) {
    const parsed = parseFrontMatter(fs.readFileSync(path.join(dir, file), 'utf8'));
    const result = parsed ? entrySchema.safeParse(parsed.data) : null;
    if (!parsed || !result?.success) {
      console.warn(`[knowledge] skipped ${file}: invalid front matter`);
      continue;
    }
    entries.push({ ...result.data, body: parsed.body });
  }
  return entries;
}

export function legalEntries(): LegalEntry[] {
  if (!cache) {
    cache = loadLegalEntries();
    const inForce = cache.filter((e) => e.status === 'IN_FORCE').length;
    console.log(`[knowledge] legal entries loaded: ${cache.length} (${inForce} IN_FORCE)`);
  }
  return cache;
}

const STOPWORDS = new Set(['the', 'and', 'for', 'with', 'from', 'that', 'this', 'other', 'into', 'are', 'was']);

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w));
}

/** Scores only IN_FORCE entries: a tag hit counts 3, a keyword hit in the entry text counts 1. */
export function retrieveLegal(terms: string[], limit = 5, entries = legalEntries()): LegalEntry[] {
  const queryTokens = new Set(terms.flatMap(tokenize));
  if (queryTokens.size === 0) return [];
  return entries
    .filter((e) => e.status === 'IN_FORCE')
    .map((e) => {
      const tagTokens = new Set(e.tags.flatMap(tokenize));
      const textTokens = new Set(tokenize(`${e.instrument} ${e.article} ${e.summaryPlain} ${e.body}`));
      let score = 0;
      for (const q of queryTokens) {
        if (tagTokens.has(q)) score += 3;
        else if (textTokens.has(q)) score += 1;
      }
      return { e, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.e.id.localeCompare(b.e.id))
    .slice(0, limit)
    .map((x) => x.e);
}
