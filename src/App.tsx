import { useEffect, useState } from 'react';
import { AiPanel } from './components/AiPanel';
import { BlockEditor } from './components/BlockEditor';
import { useEditorStore } from './store/editorStore';

function formatSavedAt(value: string | null) {
  if (!value) {
    return 'Not saved yet';
  }

  return new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
  }).format(new Date(value));
}

export default function App() {
  const { blocks, lastSavedAt, insertBlockAfter } = useEditorStore();
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);
  const lastBlockId = blocks.length ? blocks[blocks.length - 1].id : '';

  useEffect(() => {
    const syncStatus = () => setIsOnline(navigator.onLine);

    window.addEventListener('online', syncStatus);
    window.addEventListener('offline', syncStatus);

    return () => {
      window.removeEventListener('online', syncStatus);
      window.removeEventListener('offline', syncStatus);
    };
  }, []);

  return (
    <div className="app-shell">
      <header className="hero">
        <div>
          <span className="eyebrow">Notion-like AI Document Editor</span>
          <h1>Block-first writing with an AI copilot built into the canvas.</h1>
          <p>
            Create structured notes, drag sections into place, trigger slash commands, and run AI writing actions
            without leaving the document.
          </p>
        </div>

        <div className="hero-card">
          <div>
            <span>Auto-save</span>
            <strong>{formatSavedAt(lastSavedAt)}</strong>
          </div>
          <div>
            <span>Offline mode</span>
            <strong>{isOnline ? 'Online and syncing locally' : 'Offline and fully persisted locally'}</strong>
          </div>
          <button type="button" onClick={() => insertBlockAfter(lastBlockId, 'paragraph')}>
            Add block
          </button>
        </div>
      </header>

      <main className="workspace">
        <section className="editor-column">
          <div className="section-header">
            <h2>Editor canvas</h2>
            <p>Press Enter for a new block. Type / for commands. Drag blocks with the handle.</p>
          </div>

          <div className="editor-stack">
            {blocks.map((block) => (
              <BlockEditor key={block.id} block={block} />
            ))}
          </div>
        </section>

        <AiPanel />
      </main>
    </div>
  );
}
