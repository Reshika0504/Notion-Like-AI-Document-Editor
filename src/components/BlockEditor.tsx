import type { KeyboardEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { slashCommands } from '../lib/blocks';
import { useEditorStore } from '../store/editorStore';
import type { Block, BlockType, SlashCommand } from '../types';

interface BlockEditorProps {
  block: Block;
}

const textBlockTags: Record<Exclude<BlockType, 'image'>, 'p' | 'h1' | 'h2' | 'h3' | 'blockquote' | 'pre'> = {
  paragraph: 'p',
  heading1: 'h1',
  heading2: 'h2',
  heading3: 'h3',
  bullet: 'p',
  numbered: 'p',
  quote: 'blockquote',
  code: 'pre',
};

const commandForQuery = (query: string): SlashCommand[] =>
  slashCommands.filter((command) => command.label.toLowerCase().includes(query.toLowerCase()));

export function BlockEditor({ block }: BlockEditorProps) {
  const {
    activeBlockId,
    setActiveBlock,
    updateBlockContent,
    setBlockType,
    insertBlockAfter,
    removeBlock,
    reorderBlocks,
  } = useEditorStore();

  const [draft, setDraft] = useState(block.content);
  const [commandQuery, setCommandQuery] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    setDraft(block.content);
  }, [block.content]);

  useEffect(() => {
    if (activeBlockId === block.id) {
      inputRef.current?.focus();
    }
  }, [activeBlockId, block.id]);

  const applyCommand = (command: SlashCommand) => {
    const nextContent = command.template ?? '';
    setDraft(nextContent);
    setBlockType(block.id, command.type, nextContent);
    updateBlockContent(block.id, nextContent);
    setCommandQuery(null);
  };

  const onChange = (value: string) => {
    setDraft(value);
    updateBlockContent(block.id, value);

    if (value.startsWith('/')) {
      setCommandQuery(value.slice(1));
      return;
    }

    setCommandQuery(null);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (commandQuery !== null && event.key === 'Enter') {
      event.preventDefault();
      const firstCommand = commandForQuery(commandQuery)[0];

      if (firstCommand) {
        applyCommand(firstCommand);
      }

      return;
    }

    if (event.key === 'Enter' && !event.shiftKey && block.type !== 'code') {
      event.preventDefault();
      insertBlockAfter(block.id);
      return;
    }

    if (event.key === 'Backspace' && !draft && block.type !== 'image') {
      event.preventDefault();
      removeBlock(block.id);
    }
  };

  const classes = clsx('block-card', `block-${block.type}`, {
    active: activeBlockId === block.id,
    dragging,
  });

  const Tag = block.type === 'image' ? 'div' : textBlockTags[block.type];

  return (
    <article
      className={classes}
      draggable
      onDragStart={(event) => {
        setDragging(true);
        event.dataTransfer.setData('text/plain', block.id);
      }}
      onDragEnd={() => setDragging(false)}
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        const sourceId = event.dataTransfer.getData('text/plain');
        reorderBlocks(sourceId, block.id);
      }}
    >
      <button className="drag-handle" type="button" aria-label="Drag block">
        ::
      </button>

      <div className="block-body">
        <div className="block-label">{block.type}</div>

        {block.type === 'image' ? (
          <div className="image-block">
            <textarea
              ref={inputRef}
              value={draft}
              onFocus={() => setActiveBlock(block.id)}
              onChange={(event) => onChange(event.target.value)}
              placeholder="Paste an image URL"
              rows={2}
            />
            {block.meta?.src ? <img src={block.meta.src} alt={block.meta.alt ?? 'Document visual'} /> : null}
          </div>
        ) : (
          <Tag className="editable-shell">
            {(block.type === 'bullet' || block.type === 'numbered') && <span className="list-marker">{block.type === 'bullet' ? '*' : '1.'}</span>}
            <textarea
              ref={inputRef}
              value={draft}
              onFocus={() => setActiveBlock(block.id)}
              onChange={(event) => onChange(event.target.value)}
              onKeyDown={onKeyDown}
              placeholder={block.type === 'paragraph' ? 'Type / for commands' : 'Write here'}
              rows={block.type === 'code' ? 6 : 1}
            />
          </Tag>
        )}

        {commandQuery !== null ? (
          <div className="slash-menu">
            {commandForQuery(commandQuery).map((command) => (
              <button key={command.label} type="button" onClick={() => applyCommand(command)}>
                <strong>{command.label}</strong>
                <span>{command.description}</span>
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </article>
  );
}
