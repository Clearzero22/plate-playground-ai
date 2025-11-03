/**
 * AI功能插件配置文件
 * 集成AI聊天和编辑功能到Plate编辑器中
 */

'use client';

import { withAIBatch } from '@platejs/ai';
import {
  AIChatPlugin,
  AIPlugin,
  applyAISuggestions,
  streamInsertChunk,
  useChatChunk,
} from '@platejs/ai/react';
import { getPluginType, KEYS, PathApi } from 'platejs';
import { usePluginOption } from 'platejs/react';

import { AILoadingBar, AIMenu } from '@/components/ui/ai-menu';
import { AIAnchorElement, AILeaf } from '@/components/ui/ai-node';

import { useChat } from '../use-chat';
import { CursorOverlayKit } from './cursor-overlay-kit';
import { MarkdownKit } from './markdown-kit';

/**
 * 扩展AI聊天插件配置
 * 提供AI聊天功能的自定义配置，包括API端点、UI渲染组件和交互钩子
 */
export const aiChatPlugin = AIChatPlugin.extend({
  options: {
    chatOptions: {
      api: '/api/ai/command',
      body: {},
    },
  },
  render: {
    afterContainer: AILoadingBar,
    afterEditable: AIMenu,
    node: AIAnchorElement,
  },
  shortcuts: { show: { keys: 'mod+j' } },
  
  /**
   * 插件钩子函数
   * 处理AI响应流式处理和内容插入逻辑
   * @param editor - Plate编辑器实例
   * @param getOption - 获取插件选项的函数
   */
  useHooks: ({ editor, getOption }) => {
    useChat();

    const mode = usePluginOption(AIChatPlugin, 'mode');
    const toolName = usePluginOption(AIChatPlugin, 'toolName');
    
    // 处理AI响应的数据块
    useChatChunk({
      
      /**
       * 当接收到新的数据块时调用
       * 根据不同模式（插入或编辑）处理AI响应内容
       * @param chunk - 接收到的数据块
       * @param isFirst - 是否是第一个数据块
       * @param nodes - 相关节点列表
       * @param content - 完整文本内容
       */
      onChunk: ({ chunk, isFirst, nodes, text: content }) => {
        // 在插入模式下，如果是第一个数据块则创建新节点
        if (isFirst && mode == 'insert') {
          editor.tf.withoutSaving(() => {
            editor.tf.insertNodes(
              {
                children: [{ text: '' }],
                type: getPluginType(editor, KEYS.aiChat),
              },
              {
                at: PathApi.next(editor.selection!.focus.path.slice(0, 1)),
              }
            );
          });
          editor.setOption(AIChatPlugin, 'streaming', true);
        }

        // 处理插入模式下的数据流
        if (mode === 'insert' && nodes.length > 0) {
          withAIBatch(
            editor,
            () => {
              if (!getOption('streaming')) return;
              editor.tf.withScrolling(() => {
                streamInsertChunk(editor, chunk, {
                  textProps: {
                    [getPluginType(editor, KEYS.ai)]: true,
                  },
                });
              });
            },
            { split: isFirst }
          );
        }

        // 处理编辑工具在聊天模式下的建议应用
        if (toolName === 'edit' && mode === 'chat') {
          withAIBatch(
            editor,
            () => {
              applyAISuggestions(editor, content);
            },
            {
              split: isFirst,
            }
          );
        }
      },
      
      /**
       * 当数据流完成时调用
       * 重置相关状态变量
       */
      onFinish: () => {
        editor.setOption(AIChatPlugin, 'streaming', false);
        editor.setOption(AIChatPlugin, '_blockChunks', '');
        editor.setOption(AIChatPlugin, '_blockPath', null);
        editor.setOption(AIChatPlugin, '_mdxName', null);
      },
    });
  },
});

/**
 * AI功能套件
 * 组合所有AI相关的插件组件，形成完整的AI功能集
 */
export const AIKit = [
  ...CursorOverlayKit,
  ...MarkdownKit,
  AIPlugin.withComponent(AILeaf),
  aiChatPlugin,
];