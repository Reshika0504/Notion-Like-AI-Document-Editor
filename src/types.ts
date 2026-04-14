export type BlockType =
  | 'paragraph'
  | 'heading1'
  | 'heading2'
  | 'heading3'
  | 'bullet'
  | 'numbered'
  | 'quote'
  | 'code'
  | 'image';

export interface Block {
  id: string;
  type: BlockType;
  content: string;
  meta?: {
    src?: string;
    alt?: string;
  };
  updatedAt: string;
}

export interface SlashCommand {
  label: string;
  type: BlockType;
  description: string;
  template?: string;
}

export interface AiPromptConfig {
  instruction: string;
  targetText: string;
}
