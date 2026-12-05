// LLM adapter (SDS §3.2, §8.4). Server-side only; the provider is swappable behind LlmClient.
// Never log prompts or model output: only error class and status.
import Anthropic from '@anthropic-ai/sdk';
import { env } from '../env';

export interface LlmJsonRequest {
  system: string;
  user: string;
  /** JSON Schema the response must follow. */
  jsonSchema: Record<string, unknown>;
  maxTokens?: number;
}

export interface LlmClient {
  /** Returns the parsed JSON object, or throws LlmError. */
  generateJson(req: LlmJsonRequest): Promise<unknown>;
}

export class LlmError extends Error {
  constructor(public code: 'UNAVAILABLE' | 'REFUSED' | 'TRUNCATED' | 'INVALID_OUTPUT' | 'API_ERROR') {
    super(code);
  }
}

export const DEFAULT_LLM_MODEL = 'claude-opus-5-5';

class AnthropicLlmClient implements LlmClient {
  private client: Anthropic;
  private model: string;

  constructor(apiKey: string, model: string) {
    this.client = new Anthropic({ apiKey, timeout: 60_000, maxRetries: 1 });
    this.model = model;
  }

  async generateJson(req: LlmJsonRequest): Promise<unknown> {
    let response: Anthropic.Message;
    try {
      response = await this.client.messages.create({
        model: this.model,
        max_tokens: req.maxTokens ?? 16000,
        system: req.system,
        messages: [{ role: 'user', content: req.user }],
        output_config: { format: { type: 'json_schema', schema: req.jsonSchema } },
      });
    } catch (err) {
      const status = err instanceof Anthropic.APIError ? err.status : undefined;
      const name = err instanceof Error ? err.constructor.name : 'unknown';
      console.error(`[llm] call failed: ${name}${status ? ` (${status})` : ''}`);
      throw new LlmError('API_ERROR');
    }
    if (response.stop_reason === 'refusal') throw new LlmError('REFUSED');
    if (response.stop_reason === 'max_tokens') throw new LlmError('TRUNCATED');
    const text = response.content
      .filter((b): b is Anthropic.TextBlock => b.type === 'text')
      .map((b) => b.text)
      .join('');
    try {
      return JSON.parse(text);
    } catch {
      throw new LlmError('INVALID_OUTPUT');
    }
  }
}

let client: LlmClient | null | undefined;

/** Returns null when no LLM key is configured: every AI feature is optional (SDS §8.4). */
export function getLlm(): LlmClient | null {
  if (client === undefined) {
    client = env.LLM_API_KEY ? new AnthropicLlmClient(env.LLM_API_KEY, env.LLM_MODEL || DEFAULT_LLM_MODEL) : null;
  }
  return client;
}
