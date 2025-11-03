# Plate Playground Template - Project Architecture Documentation

## Overview

The Plate Playground Template is a Next.js 16 application that serves as a comprehensive demonstration of the Plate rich text editor framework. Plate is built on top of Slate.js and includes numerous plugins for advanced editing features, collaborative tools, and AI integration.

## Project Structure

```
plate-playground-template/
├── .env.example              # Environment variable examples
├── .gitignore               # Git ignore configuration
├── components.json          # shadcn/ui configuration
├── eslint.config.mjs        # ESLint configuration
├── LICENSE                  # Project license
├── next.config.ts           # Next.js configuration
├── package.json             # Project dependencies and scripts
├── pnpm-lock.yaml           # Dependency lock file
├── postcss.config.mjs       # PostCSS configuration
├── prettier.config.mjs      # Prettier configuration
├── README.md                # Project documentation
├── tsconfig.json            # TypeScript configuration
├── .claude/                 # Claude Code configuration
├── .github/                 # GitHub-specific configurations
├── .next/                   # Next.js build directory
├── docs/                    # Documentation files
├── src/                     # Source code directory
│   ├── app/                 # Next.js app directory
│   │   ├── api/             # API routes
│   │   ├── editor/          # Editor page
│   │   ├── fonts/           # Font files
│   │   ├── favicon.ico      # Favicon
│   │   ├── globals.css      # Global styles
│   │   ├── layout.tsx       # Root layout
│   │   └── page.tsx         # Home page
│   ├── components/          # React components
│   │   ├── editor/          # Editor-specific components
│   │   │   ├── plugins/     # Editor plugins
│   │   │   └── [plugin files]
│   │   └── ui/              # UI components
│   ├── hooks/               # Custom React hooks
│   └── lib/                 # Utility libraries
```

## Core Architecture

### 1. Application Layer (`src/app/`)

The application layer follows the Next.js App Router pattern:

- **Root Route (`/`)**: Redirects to the editor page
- **Editor Route (`/editor`)**: Main application page with the rich text editor
- **Layout (`layout.tsx`)**: Global layout with theme provider, font loading, and providers
- **Global Styles**: Tailwind CSS with custom variables and theme support

### 2. Editor Core (`src/components/editor/`)

The editor core contains the fundamental editor components:

- **`plate-editor.tsx`**: Main editor component that initializes and renders the Plate editor with pre-configured content
- **`editor-kit.tsx`**: Comprehensive plugin configuration that assembles all editor features into a single kit
- **`editor-base-kit.tsx`**: Base editor configuration and types
- **`plate-types.ts`**: Type definitions for the Plate editor system

### 3. Plugin System (`src/components/editor/plugins/`)

The project implements a comprehensive modular plugin system with these categories:

#### Content Elements
- **Basic Blocks**: Paragraphs, headings, blockquotes
- **Code Blocks**: Syntax-highlighted code with language support
- **Tables**: Advanced table editing with cells, headers, and formatting
- **Media**: Image, video, audio, and file embedding support
- **Callouts**: Note, warning, and info block styling
- **Toggles**: Collapsible content sections
- **Math**: LaTeX equation rendering

#### Formatting & Styling
- **Basic Marks**: Bold, italic, underline, strikethrough, code
- **Alignment**: Text alignment options (left, center, right, justify)
- **Font**: Color, size, and font family selection
- **Line Height**: Line spacing controls
- **Indentation**: Text indentation features

#### Collaborative Features
- **Comments**: Inline commenting system for collaboration
- **Suggestions**: Track changes functionality with insert/delete suggestions
- **Discussions**: Conversation threading on content
- **Mentions**: @mention users within content

#### Editing Helpers
- **Slash Commands**: `/` command palette for quick actions
- **Autoformat**: Markdown-like autoformatting rules
- **Drag & Drop**: Block-level drag and drop functionality
- **Emoji Picker**: Emoji selection and insertion
- **Links**: Link creation and management

#### AI Integration
- **AI Kit**: AI-powered content generation and editing
- **Copilot Kit**: Advanced AI assistance features

#### Parsing & Import/Export
- **Markdown**: Markdown import and export capabilities
- **DOCX**: Microsoft Word document support

#### UI Components
- **Toolbars**: Fixed and floating toolbar systems
- **Placeholders**: Empty state placeholders
- **Menus**: Context menus and command palettes

### 4. UI Components (`src/components/ui/`)

Extensive collection of UI components organized by function:

#### Node Components
- Individual renderers for each content type (headings, paragraphs, lists, etc.)
- Static and interactive versions for different use cases

#### Toolbar Components
- Various toolbar implementations (fixed, floating, inline)
- Specialized toolbar buttons for each feature

#### Menu Components
- Command palettes and context menus
- Dropdown and popover implementations

#### Collaborative UI
- Comment and suggestion rendering components
- Discussion thread interfaces
- User presence indicators

#### Utility Components
- Standard UI elements following shadcn/ui patterns
- Accessible form controls and feedback components

### 5. Shared Libraries (`src/lib/`)

- **`utils.ts`**: Common TypeScript utilities and helper functions
- **`uploadthing.ts`**: UploadThing integration for file uploads
- **`markdown-joiner-transform.ts`**: Specialized markdown processing utilities

### 6. React Hooks (`src/hooks/`)

- **`use-font.tsx`**: Font loading and management
- **`use-is-touch-device.ts`**: Touch device detection
- **`use-mounted.ts`**: Component mount state tracking
- **`use-upload-file.ts`**: File upload handling with progress tracking
- **`use-debounce.ts`**: Debounced function execution

## Key Technologies & Features

### 1. Plate Editor Framework
- Built on Slate.js (decentralized rich text editor framework)
- Extensive plugin ecosystem with over 40+ plugins
- Type-safe implementation with TypeScript
- Modular architecture allowing selective feature inclusion

### 2. AI Integration
- **AI SDK**: Integration with various AI providers
- **DeepSeek Gateway**: AI model access through gateway
- **AI Gateway**: Generic AI provider interface
- **Smart Editing**: AI-powered content generation and editing assistance

### 3. Collaborative Editing
- **Comments**: Inline commenting system for content review
- **Suggestions**: Track changes functionality with approval/rejection
- **Real-time Features**: Based on Yjs for collaborative editing (though not fully visible)

### 4. Content Richness
- **Media Embedding**: Rich media support (images, videos, audio, files)
- **Equations**: Mathematical formula rendering
- **Code Blocks**: Syntax highlighting with multiple language support
- **Tables**: Advanced table editing capabilities
- **Toc**: Table of contents generation

### 5. UI Framework
- **shadcn/ui**: Modern, accessible component library
- **Tailwind CSS**: Utility-first styling with CSS variables
- **Radix UI**: Accessible low-level components
- **Lucide React**: Consistent icon system

### 6. Development Environment
- **Next.js 16**: Latest React framework with App Router
- **React 19**: Latest React features and performance improvements
- **TypeScript**: Full type safety and development experience
- **ESLint + Prettier**: Automated code quality and formatting
- **React Compiler**: Performance optimization through compilation

## Configuration Files

### `package.json`
- **Dependencies**: Plate ecosystem, UI components, AI SDK, and utilities
- **Scripts**: Build, dev, lint, and type checking commands
- **Peer Dependencies**: React, React DOM with flexible versioning

### `components.json`
- **shadcn/ui**: Configuration for component library integration
- **Aliases**: Path aliases for components, utilities, and hooks
- **Styling**: Tailwind CSS configuration and theme settings

### `next.config.ts`
- **React Compiler**: Enabled for performance optimization
- **Redirects**: Root route redirects to editor page
- **Turbopack**: Experimental configuration for development

### `tsconfig.json`
- **Strict Settings**: Type checking with appropriate strictness
- **Path Mapping**: `@/*` aliases for cleaner imports
- **Next.js Plugin**: TypeScript/Next.js integration

## Key Features & Capabilities

### 1. Comprehensive Editor Features
- Rich text formatting with WYSIWYG experience
- Advanced content types (tables, code, math, media)
- Keyboard shortcuts for efficient editing
- Real-time collaborative editing tools

### 2. AI-Powered Editing
- Content generation and continuation
- Grammar and style improvement suggestions
- Content summarization and explanation
- Smart formatting based on context

### 3. Collaborative Workflows
- Inline commenting system for discussion
- Suggestion tracking with approval workflow
- User mention notifications
- Change tracking and review capabilities

### 4. Content Import/Export
- Markdown conversion in both directions
- DOCX import capabilities
- Media handling with upload support
- Rich export options

### 5. Extensibility
- Plugin-based architecture for feature addition
- Theme customization capabilities
- Custom node type implementation
- Event handling and customization hooks

## Use Cases

This project template is ideal for:

1. **Content Management Systems**: Rich content creation with advanced features
2. **Documentation Platforms**: Collaborative documentation with comments and suggestions
3. **Note-Taking Applications**: Rich text notes with media and organization features
4. **Educational Platforms**: Content creation with mathematical equations and multimedia
5. **Collaborative Writing**: Multi-user editing with commenting and suggestion workflows
6. **AI-Enhanced Writing Tools**: Content creation with AI assistance
7. **Enterprise Content Creation**: Professional content editing with version control features

## Development Workflow

### Getting Started
1. Copy `.env.example` to `.env.local`
2. Configure API keys for AI Gateway and UploadThing
3. Install dependencies with `pnpm install`
4. Start development server with `pnpm dev`
5. Visit `http://localhost:3000/editor` to use the editor

### Customization
- Selectively enable/disable plugins in `editor-kit.tsx`
- Add custom node types following existing patterns
- Modify UI components to match design requirements
- Extend hooks for additional functionality

This template provides a solid foundation for building advanced rich text editing applications with modern web technologies and collaborative features.