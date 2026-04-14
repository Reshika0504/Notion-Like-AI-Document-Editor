import type { Block, BlockType, SlashCommand } from '../types';

export const slashCommands: SlashCommand[] = [
  { label: 'Text', type: 'paragraph', description: 'Start writing plain text' },
  { label: 'Heading 1', type: 'heading1', description: 'Large section heading' },
  { label: 'Heading 2', type: 'heading2', description: 'Medium section heading' },
  { label: 'Heading 3', type: 'heading3', description: 'Compact section heading' },
  { label: 'Bullet List', type: 'bullet', description: 'A bulleted list item' },
  { label: 'Numbered List', type: 'numbered', description: 'An ordered list item' },
  { label: 'Quote', type: 'quote', description: 'Highlight a quote or callout' },
  { label: 'Code', type: 'code', description: 'Insert a code block', template: 'const answer = 42;' },
  {
    label: 'Image',
    type: 'image',
    description: 'Paste an image URL into the block',
    template: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80',
  },
];

export const createBlock = (type: BlockType = 'paragraph', content = ''): Block => ({
  id: crypto.randomUUID(),
  type,
  content,
  updatedAt: new Date().toISOString(),
  meta: type === 'image' ? { src: content, alt: 'Document visual' } : undefined,
});

export const createStarterDocument = (): Block[] => [
  createBlock('heading1', 'Project Brief'),
  createBlock(
    'paragraph',
    'Build a Notion-like editor with fluid block creation, native drag and drop, slash commands, and AI-powered writing assistance.',
  ),
  createBlock('heading2', 'Launch Goals'),
  createBlock('bullet', 'Write fast with keyboard-first block editing'),
  createBlock('bullet', 'Summarize and rewrite content without leaving the page'),
  createBlock('bullet', 'Persist drafts offline with seamless auto-save'),
  createBlock('heading2', 'Notes'),
  createBlock(
    'paragraph',
    'Type "/" in any block to transform it into a different block type or create richer content.',
  ),
];
