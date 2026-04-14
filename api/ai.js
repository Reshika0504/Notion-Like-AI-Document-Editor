const OPENAI_URL = 'https://api.openai.com/v1/responses';

function buildPrompt(instruction, targetText) {
  return `${instruction}\n\nContent:\n${targetText}\n\nRespond with plain text only.`;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    res.status(500).json({ error: 'OPENAI_API_KEY is not configured on the server.' });
    return;
  }

  const { instruction, targetText } = req.body ?? {};

  if (typeof instruction !== 'string' || typeof targetText !== 'string' || !instruction.trim()) {
    res.status(400).json({ error: 'Invalid AI request payload.' });
    return;
  }

  try {
    const response = await fetch(OPENAI_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4.1-mini',
        input: buildPrompt(instruction, targetText),
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      res.status(response.status).json({
        error: `OpenAI request failed: ${errorText.slice(0, 300)}`,
      });
      return;
    }

    const data = await response.json();
    const text = data.output_text;

    if (typeof text !== 'string' || !text.trim()) {
      res.status(502).json({ error: 'OpenAI response did not include output_text.' });
      return;
    }

    res.status(200).json({ text: text.trim() });
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Unknown AI server error.',
    });
  }
}
