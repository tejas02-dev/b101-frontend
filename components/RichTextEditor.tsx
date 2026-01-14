"use client";

import React, { useCallback, useMemo } from 'react';
import { createEditor, type Descendant, Editor, Element as SlateElement, Transforms, Range } from 'slate';
import { Editable, ReactEditor, RenderElementProps, RenderLeafProps, Slate, useSlate, withReact } from 'slate-react';
import { withHistory } from 'slate-history';
import { 
  Bold, 
  Italic, 
  List, 
  ListOrdered, 
  Link, 
  Image as ImageIcon,
  Video,
  Undo,
  Redo,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

// Define custom types
type CustomElement = 
  | { type: 'paragraph'; children: CustomText[] }
  | { type: 'heading-one'; children: CustomText[] }
  | { type: 'heading-two'; children: CustomText[] }
  | { type: 'bulleted-list'; children: CustomElement[] }
  | { type: 'numbered-list'; children: CustomElement[] }
  | { type: 'list-item'; children: CustomText[] }
  | { type: 'link'; url: string; children: CustomText[] }
  | { type: 'image'; url: string; alt?: string; children: [{ text: '' }] }
  | { type: 'video'; url: string; children: [{ text: '' }] };

type CustomText = {
  text: string;
  bold?: boolean;
  italic?: boolean;
  code?: boolean;
};

declare module 'slate' {
  interface CustomTypes {
    Editor: ReactEditor;
    Element: CustomElement;
    Text: CustomText;
  }
}

const LIST_TYPES = ['numbered-list', 'bulleted-list'];

interface RichTextEditorProps {
  value: Descendant[];
  onChange: (value: Descendant[]) => void;
  placeholder?: string;
  className?: string;
}

// Toolbar button component
const ToolbarButton = ({ 
  format, 
  icon: Icon, 
  ...props 
}: { 
  format: string; 
  icon: React.ComponentType<{ className?: string }>;
} & React.ComponentProps<typeof Button>) => {
  const editor = useSlate();
  const isActive = isMarkActive(editor, format) || isBlockActive(editor, format);

  return (
    <Button
      type="button"
      variant={isActive ? "default" : "ghost"}
      size="icon"
      className={cn("h-8 w-8", isActive && "bg-indigo-100 dark:bg-indigo-900/30")}
      onMouseDown={(e) => {
        e.preventDefault();
        toggleMark(editor, format);
      }}
      {...props}
    >
      <Icon className="h-4 w-4" />
    </Button>
  );
};

// Block button component
const BlockButton = ({ 
  format, 
  icon: Icon 
}: { 
  format: string; 
  icon: React.ComponentType<{ className?: string }>;
}) => {
  const editor = useSlate();
  const isActive = isBlockActive(editor, format);

  return (
    <Button
      type="button"
      variant={isActive ? "default" : "ghost"}
      size="icon"
      className={cn("h-8 w-8", isActive && "bg-indigo-100 dark:bg-indigo-900/30")}
      onMouseDown={(e) => {
        e.preventDefault();
        toggleBlock(editor, format);
      }}
    >
      <Icon className="h-4 w-4" />
    </Button>
  );
};

// Check if mark is active
const isMarkActive = (editor: Editor, format: string) => {
  const marks = Editor.marks(editor);
  return marks ? marks[format as keyof typeof marks] === true : false;
};

// Check if block is active
const isBlockActive = (editor: Editor, format: string) => {
  const { selection } = editor;
  if (!selection) return false;

  // For list types, check if we're inside a list container of that type
  if (LIST_TYPES.includes(format)) {
    const nodes = Array.from(
      Editor.nodes(editor, {
        at: Editor.unhangRange(editor, selection),
        match: (n) =>
          !Editor.isEditor(n) &&
          SlateElement.isElement(n) &&
          n.type === format,
      })
    );
    return nodes.length > 0;
  }

  const [match] = Array.from(
    Editor.nodes(editor, {
      at: Editor.unhangRange(editor, selection),
      match: (n) =>
        !Editor.isEditor(n) &&
        SlateElement.isElement(n) &&
        n.type === format,
    })
  );

  return !!match;
};

// Toggle mark
const toggleMark = (editor: Editor, format: string) => {
  const isActive = isMarkActive(editor, format);

  if (isActive) {
    Editor.removeMark(editor, format);
  } else {
    Editor.addMark(editor, format, true);
  }
};

// Toggle block
const toggleBlock = (editor: Editor, format: string) => {
  const isActive = isBlockActive(editor, format);
  const isList = LIST_TYPES.includes(format);

  if (isList) {
    if (isActive) {
      // Convert list back to paragraphs
      Transforms.unwrapNodes(editor, {
        match: (n) =>
          !Editor.isEditor(n) &&
          SlateElement.isElement(n) &&
          LIST_TYPES.includes(n.type),
        split: true,
      });
      Transforms.setNodes(editor, { type: 'paragraph' });
    } else {
      // Convert to list: set nodes to list-item, then wrap in list container
      Transforms.setNodes(editor, { type: 'list-item' });
      const listBlock = { type: format, children: [] };
      Transforms.wrapNodes(editor, listBlock);
    }
  } else {
    // For non-list blocks, just set the type
    Transforms.setNodes(editor, { type: format });
  }
};

// Render leaf (text formatting)
const Leaf = ({ attributes, children, leaf }: RenderLeafProps) => {
  if (leaf.bold) {
    children = <strong>{children}</strong>;
  }

  if (leaf.italic) {
    children = <em>{children}</em>;
  }

  if (leaf.code) {
    children = <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded text-sm">{children}</code>;
  }

  return <span {...attributes}>{children}</span>;
};

// Render element component (block types)
const Element = ({ attributes, children, element }: RenderElementProps) => {
  const editor = useSlate();
  
  switch (element.type) {
    case 'heading-one':
      return <h1 className="text-2xl font-bold mb-2" {...attributes}>{children}</h1>;
    case 'heading-two':
      return <h2 className="text-xl font-semibold mb-2" {...attributes}>{children}</h2>;
    case 'bulleted-list':
      return <ul className="list-disc pl-6 mb-2" {...attributes}>{children}</ul>;
    case 'numbered-list':
      return <ol className="list-decimal pl-6 mb-2" {...attributes}>{children}</ol>;
    case 'list-item':
      return <li {...attributes}>{children}</li>;
    case 'link':
      return (
        <a
          href={element.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-indigo-600 dark:text-indigo-400 underline"
          {...attributes}
        >
          {children}
        </a>
      );
    case 'image':
      return (
        <div {...attributes} className="my-2 relative inline-block group">
          <div
            contentEditable={false}
            className="relative"
          >
            <img
              src={element.url}
              alt={element.alt || 'Image'}
              className="max-w-[200px] max-h-[200px] object-contain rounded-lg border border-gray-200 dark:border-gray-700"
            />
            <button
              contentEditable={false}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                const path = ReactEditor.findPath(editor, element);
                Transforms.removeNodes(editor, { at: path });
              }}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 z-10"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
          {children}
        </div>
      );
    case 'video':
      return (
        <div {...attributes} className="my-2 relative inline-block group">
          <div
            contentEditable={false}
            className="relative"
          >
            <video
              src={element.url}
              controls
              className="max-w-[200px] max-h-[200px] object-contain rounded-lg border border-gray-200 dark:border-gray-700"
            />
            <button
              contentEditable={false}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                const path = ReactEditor.findPath(editor, element);
                Transforms.removeNodes(editor, { at: path });
              }}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 z-10"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
          {children}
        </div>
      );
    default:
      return <p className="mb-2" {...attributes}>{children}</p>;
  }
};

export function RichTextEditor({ value, onChange, placeholder = "What do you want to talk about?", className }: RichTextEditorProps) {
  const editor = useMemo(() => {
    const e = withHistory(withReact(createEditor()));
    
    // Mark images and videos as void elements
    const { isVoid, insertBreak } = e;
    e.isVoid = (element) => {
      return element.type === 'image' || element.type === 'video' ? true : isVoid(element);
    };
    
    // Handle Enter key on void elements (images/videos) - insert new paragraph instead of duplicating
    e.insertBreak = () => {
      const { selection } = e;
      if (selection) {
        const [match] = Array.from(
          Editor.nodes(e, {
            match: (n) =>
              !Editor.isEditor(n) &&
              SlateElement.isElement(n) &&
              (n.type === 'image' || n.type === 'video'),
          })
        );

        if (match) {
          // If we're at a void element, insert a new paragraph after it
          const [, path] = match;
          const nextPath = [path[0] + 1];
          const newNode = { type: 'paragraph', children: [{ text: '' }] };
          Transforms.insertNodes(e, newNode, { at: nextPath });
          Transforms.select(e, nextPath);
          return;
        }
      }
      insertBreak();
    };
    
    
    return e;
  }, []);

  const renderElement = useCallback((props: RenderElementProps) => {
    return <Element {...props} />;
  }, []);
  const renderLeaf = useCallback((props: RenderLeafProps) => <Leaf {...props} />, []);

  const handleUndo = () => {
    editor.undo();
  };

  const handleRedo = () => {
    editor.redo();
  };

  const handleAddLink = () => {
    const url = window.prompt('Enter the URL of the link:');
    if (!url) return;

    const { selection } = editor;
    if (selection) {
      const isCollapsed = selection && selection.anchor.path[0] === selection.focus.path[0] &&
        selection.anchor.offset === selection.focus.offset;

      const link: CustomElement = {
        type: 'link',
        url,
        children: isCollapsed ? [{ text: url }] : [],
      };

      if (isCollapsed) {
        Transforms.insertNodes(editor, link);
      } else {
        Transforms.wrapNodes(editor, link, { split: true });
      }
    }
  };

  const handleAddImage = () => {
    // Create a file input element
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      // Read the file as data URL
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = reader.result as string;
        const image: CustomElement = {
          type: 'image',
          url: dataUrl,
          alt: 'User uploaded image',
          children: [{ text: '' }],
        };

        Transforms.insertNodes(editor, image);
        // Move cursor after the image
        Transforms.move(editor);
      };
      reader.readAsDataURL(file);
    };
    input.click();
  };

  const handleAddVideo = () => {
    // Create a file input element
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'video/*';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      // Read the file as data URL
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = reader.result as string;
        const video: CustomElement = {
          type: 'video',
          url: dataUrl,
          children: [{ text: '' }],
        };

        Transforms.insertNodes(editor, video);
        // Move cursor after the video
        Transforms.move(editor);
      };
      reader.readAsDataURL(file);
    };
    input.click();
  };

  return (
    <div className={cn("border rounded-md", className)}>
      <Slate editor={editor} initialValue={value} onChange={onChange}>
        {/* Toolbar */}
        <div className="flex items-center gap-1 p-2 border-b bg-gray-50 dark:bg-gray-900/50 rounded-t-md">
          <div className="flex items-center gap-1">
            <ToolbarButton format="bold" icon={Bold} />
            <ToolbarButton format="italic" icon={Italic} />
          </div>
          
          <div className="w-px h-6 bg-gray-300 dark:bg-gray-700 mx-1" />
          
          <div className="flex items-center gap-1">
            <BlockButton format="bulleted-list" icon={List} />
            <BlockButton format="numbered-list" icon={ListOrdered} />
          </div>
          
          <div className="w-px h-6 bg-gray-300 dark:bg-gray-700 mx-1" />
          
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onMouseDown={(e) => {
                e.preventDefault();
                handleAddLink();
              }}
            >
              <Link className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onMouseDown={(e) => {
                e.preventDefault();
                handleAddImage();
              }}
            >
              <ImageIcon className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onMouseDown={(e) => {
                e.preventDefault();
                handleAddVideo();
              }}
            >
              <Video className="h-4 w-4" />
            </Button>
          </div>
          
          <div className="flex-1" />
          
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onMouseDown={(e) => {
                e.preventDefault();
                handleUndo();
              }}
            >
              <Undo className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onMouseDown={(e) => {
                e.preventDefault();
                handleRedo();
              }}
            >
              <Redo className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Editor */}
        <Editable
          renderElement={renderElement}
          renderLeaf={renderLeaf}
          placeholder={placeholder}
          className="min-h-[200px] px-4 py-3 focus:outline-none prose prose-sm dark:prose-invert max-w-none"
          style={{
            minHeight: '200px',
          }}
          onKeyDown={(event) => {
            // Handle Enter key on void elements (images/videos)
            if (event.key === 'Enter') {
              const { selection } = editor;
              if (selection) {
                const [match] = Array.from(
                  Editor.nodes(editor, {
                    match: (n) =>
                      !Editor.isEditor(n) &&
                      SlateElement.isElement(n) &&
                      (n.type === 'image' || n.type === 'video'),
                  })
                );

                if (match) {
                  event.preventDefault();
                  // Insert a new paragraph after the void element
                  const [, path] = match;
                  const nextPath = [path[0] + 1];
                  const newNode = { type: 'paragraph', children: [{ text: '' }] };
                  Transforms.insertNodes(editor, newNode, { at: nextPath });
                  Transforms.select(editor, nextPath);
                }
              }
            }
          }}
        />
      </Slate>
    </div>
  );
}

// Helper function to convert Slate value to plain text or HTML
export function serializeToPlainText(value: Descendant[]): string {
  return value
    .map((n) => {
      if ('text' in n) {
        return n.text;
      }
      return serializeToPlainText(n.children as Descendant[]);
    })
    .join('\n');
}

// Helper function to create initial value
export function createInitialValue(): Descendant[] {
  return [
    {
      type: 'paragraph',
      children: [{ text: '' }],
    },
  ];
}

// Export Descendant type for use in other components
export type { Descendant } from 'slate';
