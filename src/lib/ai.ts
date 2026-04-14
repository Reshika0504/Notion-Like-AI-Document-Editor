import type { AiPromptConfig } from '../types';

const OPENAI_URL = 'https://api.openai.com/v1/responses';

const buildPrompt = ({ instruction, targetText }: AiPromptConfig) =>
  `${instruction}\n\nContent:\n${targetText}\n\nRespond with plain text only.`;

export async function runAiAction(config: AiPromptConfig): Promise<string> {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY;

  if (!apiKey) {
    return [
      'OpenAI API key not configured.',
      'Set VITE_OPENAI_API_KEY in a .env file for live AI responses.',
      '',
      `Requested action: ${config.instruction}`,
      '',
      'Preview fallback:',
      config.targetText.slice(0, 280) || 'No text selected.',
    ].join('\n');
  }

  const response = await fetch(OPENAI_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4.1-mini',
      input: buildPrompt(config),
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI request failed with status ${response.status}`);
  }

  const data = await response.json();
  const text = data.output_text;

  if (typeof text !== 'string' || !text.trim()) {
    throw new Error('OpenAI response did not include output_text');
  }

  return text.trim();
}
