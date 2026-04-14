import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { createBlock, createStarterDocument } from '../lib/blocks';
import type { Block, BlockType } from '../types';

interface EditorState {
  blocks: Block[];
  activeBlockId: string | null;
  aiResult: string;
  aiLoading: boolean;
  lastSavedAt: string | null;
  setActiveBlock: (id: string | null) => void;
  updateBlockContent: (id: string, content: string) => void;
  setBlockType: (id: string, type: BlockType, content?: string) => void;
  insertBlockAfter: (id: string, type?: BlockType, content?: string) => string;
  removeBlock: (id: string) => void;
  reorderBlocks: (sourceId: string, targetId: string) => void;
  setAiResult: (value: string) => void;
  setAiLoading: (value: boolean) => void;
}

const touchBlock = (block: Block, patch: Partial<Block>): Block => ({
  ...block,
  ...patch,
  updatedAt: new Date().toISOString(),
});

export const useEditorStore = create<EditorState>()(
  persist(
    (set) => ({
      blocks: createStarterDocument(),
      activeBlockId: null,
      aiResult: '',
      aiLoading: false,
      lastSavedAt: new Date().toISOString(),
      setActiveBlock: (id) => set({ activeBlockId: id }),
      updateBlockContent: (id, content) =>
        set((state) => ({
          blocks: state.blocks.map((block) =>
            block.id === id
              ? touchBlock(block, {
                  content,
                  meta: block.type === 'image' ? { ...block.meta, src: content } : block.meta,
                })
              : block,
          ),
          lastSavedAt: new Date().toISOString(),
        })),
      setBlockType: (id, type, content) =>
        set((state) => ({
          blocks: state.blocks.map((block) =>
            block.id === id
              ? touchBlock(block, {
                  type,
                  content: content ?? block.content,
                  meta:
                    type === 'image'
                      ? { src: content ?? block.content, alt: block.meta?.alt ?? 'Document visual' }
                      : undefined,
                })
              : block,
          ),
          lastSavedAt: new Date().toISOString(),
        })),
      insertBlockAfter: (id, type = 'paragraph', content = '') => {
        const nextBlock = createBlock(type, content);

        set((state) => {
          const index = state.blocks.findIndex((block) => block.id === id);
          const blocks = [...state.blocks];

          if (index === -1) {
            blocks.push(nextBlock);
          } else {
            blocks.splice(index + 1, 0, nextBlock);
          }

          return {
            blocks,
            activeBlockId: nextBlock.id,
            lastSavedAt: new Date().toISOString(),
          };
        });

        return nextBlock.id;
      },
      removeBlock: (id) =>
        set((state) => {
          if (state.blocks.length === 1) {
            return {
              blocks: [createBlock()],
              activeBlockId: null,
              lastSavedAt: new Date().toISOString(),
            };
          }

          return {
            blocks: state.blocks.filter((block) => block.id !== id),
            activeBlockId: state.activeBlockId === id ? null : state.activeBlockId,
            lastSavedAt: new Date().toISOString(),
          };
        }),
      reorderBlocks: (sourceId, targetId) =>
        set((state) => {
          const sourceIndex = state.blocks.findIndex((block) => block.id === sourceId);
          const targetIndex = state.blocks.findIndex((block) => block.id === targetId);

          if (sourceIndex === -1 || targetIndex === -1 || sourceIndex === targetIndex) {
            return state;
          }

          const blocks = [...state.blocks];
          const [moved] = blocks.splice(sourceIndex, 1);
          blocks.splice(targetIndex, 0, moved);

          return {
            blocks,
            lastSavedAt: new Date().toISOString(),
          };
        }),
      setAiResult: (value) => set({ aiResult: value }),
      setAiLoading: (value) => set({ aiLoading: value }),
    }),
    {
      name: 'notionlike-editor-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        blocks: state.blocks,
        lastSavedAt: state.lastSavedAt,
      }),
    },
  ),
);
