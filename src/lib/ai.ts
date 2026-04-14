import type { AiPromptConfig } from '../types';

const buildPrompt = ({ instruction, targetText }: AiPromptConfig) =>
  `${instruction}\n\nContent:\n${targetText}\n\nRespond with plain text only.`;

export async function runAiAction(config: AiPromptConfig): Promise<string> {
  try {
    const response = await fetch('/api/ai', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(config),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(typeof data?.error === 'string' ? data.error : `AI request failed with status ${response.status}`);
    }

    if (typeof data?.text !== 'string' || !data.text.trim()) {
      throw new Error('AI response did not include text.');
    }

    return data.text.trim();
  } catch {
    return [
      'AI endpoint unavailable.',
      'On Vercel, set OPENAI_API_KEY in Project Settings > Environment Variables.',
      'For local server-side AI testing, run the app with Vercel dev instead of plain Vite dev.',
      '',
      `Requested action: ${config.instruction}`,
      '',
      'Preview fallback:',
      buildPrompt(config).slice(0, 280),
    ].join('\n');
  }
}
