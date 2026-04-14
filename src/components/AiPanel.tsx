import { useMemo, useState } from 'react';
import { runAiAction } from '../lib/ai';
import { useEditorStore } from '../store/editorStore';

const prompts = {
  summarize: 'Summarize this content into crisp project-ready bullet points.',
  rewrite: 'Rewrite this content to sound more polished, confident, and concise.',
  ideas: 'Generate five concrete ideas that extend or improve this content.',
} as const;

type PromptKey = keyof typeof prompts;

export function AiPanel() {
  const { blocks, activeBlockId, aiLoading, aiResult, setAiLoading, setAiResult } = useEditorStore();
  const [selectedPrompt, setSelectedPrompt] = useState<PromptKey>('summarize');

  const activeBlock = useMemo(() => blocks.find((block) => block.id === activeBlockId) ?? null, [activeBlockId, blocks]);

  const documentText = useMemo(
    () =>
      blocks
        .map((block) => block.content.trim())
        .filter(Boolean)
        .join('\n'),
    [blocks],
  );

  const runAction = async (prompt: PromptKey) => {
    setSelectedPrompt(prompt);
    setAiLoading(true);

    try {
      const result = await runAiAction({
        instruction: prompts[prompt],
        targetText: activeBlock?.content.trim() || documentText,
      });

      setAiResult(result);
    } catch (error) {
      setAiResult(error instanceof Error ? error.message : 'AI action failed.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <aside className="ai-panel">
      <div className="panel-header">
        <span className="eyebrow">AI Copilot</span>
        <h2>Document actions</h2>
        <p>
          Run fast writing workflows on the active block when one is selected, otherwise use the full document.
        </p>
      </div>

      <div className="ai-actions">
        <button type="button" onClick={() => runAction('summarize')} className={selectedPrompt === 'summarize' ? 'selected' : ''}>
          Summarize text
        </button>
        <button type="button" onClick={() => runAction('rewrite')} className={selectedPrompt === 'rewrite' ? 'selected' : ''}>
          Rewrite content
        </button>
        <button type="button" onClick={() => runAction('ideas')} className={selectedPrompt === 'ideas' ? 'selected' : ''}>
          Generate ideas
        </button>
      </div>

      <div className="ai-output">
        <div className="output-meta">
          <span>{aiLoading ? 'Thinking...' : activeBlock ? 'Active block output' : 'Document output'}</span>
        </div>
        <pre>{aiResult || 'Select an action to generate AI-assisted output.'}</pre>
      </div>
    </aside>
  );
}
