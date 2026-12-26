interface MdastNode {
  type: string;
  value?: string;
  lang?: string | null;
  url?: string;
  alt?: string;
  children?: MdastNode[];
  data?: {
    hName?: string;
    hProperties?: Record<string, unknown>;
  };
}

interface VFileLike {
  data?: {
    astro?: {
      frontmatter?: {
        attachmentDir?: string;
      };
    };
  };
}

const OBSIDIAN_INLINE_RE = /!\[\[([^\]]+)\]\]|\[\[([^\]]+)\]\]|==([^=\n]+)==/g;
const IMAGE_EXT_RE = /\.(png|jpe?g|gif|webp|svg|avif)$/i;
const DIM_RE = /^(\d+)(?:x(\d+))?$/;

const SKIP_CHILDREN_TYPES = new Set([
  'code',
  'inlineCode',
  'math',
  'inlineMath',
  'html',
  'definition',
]);

function slugifyHeading(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-');
}

function parseEmbedNode(inner: string, attachmentDir?: string): MdastNode {
  const parts = inner.split('|').map((part) => part.trim());
  const rawTarget = (parts[0] ?? '').split('#')[0].trim();
  const fileName = rawTarget.split('/').pop()?.trim() || rawTarget;

  let width: string | undefined;
  let height: string | undefined;
  let customAlt: string | undefined;

  for (let i = parts.length - 1; i >= 1; i--) {
    const seg = parts[i];
    if (!seg) continue;
    const dimMatch = seg.match(DIM_RE);
    if (dimMatch) {
      if (!width) {
        width = dimMatch[1];
        height = dimMatch[2];
      }
      continue;
    }
    if (!customAlt) {
      customAlt = seg;
    }
  }

  const encodedFile = encodeURIComponent(fileName);
  const url = attachmentDir
    ? `/archive-attachments/${attachmentDir}/${encodedFile}`
    : `/assets/${encodedFile}`;

  if (IMAGE_EXT_RE.test(fileName)) {
    const hProperties: Record<string, unknown> = {
      loading: 'lazy',
      decoding: 'async',
      className: ['obsidian-embed-img'],
    };
    if (width) {
      hProperties.style = `width: min(100%, ${width}px); height: auto;`;
      if (height) {
        hProperties.width = Number(width);
        hProperties.height = Number(height);
      }
    }
    return {
      type: 'image',
      url,
      alt: customAlt || fileName.replace(/\.[^.]+$/, ''),
      data: { hProperties },
    };
  }

  return {
    type: 'link',
    url,
    data: {
      hProperties: {
        className: ['obsidian-file-embed'],
        download: fileName,
      },
    },
    children: [
      {
        type: 'text',
        value: `Attachment: ${customAlt || fileName} ↓`,
      },
    ],
  };
}

function parseWikilinkNode(inner: string, insideLink: boolean): MdastNode {
  const parts = inner.split('|').map((part) => part.trim());
  const target = parts[0] ?? '';
  const alias = parts[1];

  if (target.startsWith('#') && !insideLink) {
    const headingText = target.slice(1).trim();
    const slug = slugifyHeading(headingText);
    return {
      type: 'link',
      url: `#${slug}`,
      data: {
        hProperties: {
          className: ['obsidian-wikilink'],
        },
      },
      children: [
        {
          type: 'text',
          value: alias || headingText,
        },
      ],
    };
  }

  return {
    type: 'obsidianWikilink',
    data: {
      hName: 'span',
      hProperties: {
        className: ['obsidian-wikilink', 'obsidian-wikilink--unresolved'],
      },
    },
    children: [
      {
        type: 'text',
        value: alias || target,
      },
    ],
  };
}

function transformTextValue(
  value: string,
  attachmentDir: string | undefined,
  insideLink: boolean,
): MdastNode[] | null {
  OBSIDIAN_INLINE_RE.lastIndex = 0;
  if (!OBSIDIAN_INLINE_RE.test(value)) return null;

  OBSIDIAN_INLINE_RE.lastIndex = 0;
  const result: MdastNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = OBSIDIAN_INLINE_RE.exec(value)) !== null) {
    const index = match.index;
    if (index > lastIndex) {
      result.push({ type: 'text', value: value.slice(lastIndex, index) });
    }

    if (match[1] !== undefined) {
      result.push(parseEmbedNode(match[1], attachmentDir));
    } else if (match[2] !== undefined) {
      result.push(parseWikilinkNode(match[2], insideLink));
    } else if (match[3] !== undefined) {
      result.push({
        type: 'obsidianMark',
        data: {
          hName: 'mark',
          hProperties: {
            className: ['obsidian-mark'],
          },
        },
        children: [{ type: 'text', value: match[3] }],
      });
    }

    lastIndex = index + match[0].length;
  }

  if (lastIndex < value.length) {
    result.push({ type: 'text', value: value.slice(lastIndex) });
  }

  return result;
}

function walk(node: MdastNode, attachmentDir: string | undefined, insideLink: boolean): void {
  if (node.type === 'code' && typeof node.lang === 'string' && node.lang.trim()) {
    node.lang = node.lang.trim().toLowerCase();
    return;
  }

  if (SKIP_CHILDREN_TYPES.has(node.type) || !Array.isArray(node.children)) {
    return;
  }

  const nextInsideLink = insideLink || node.type === 'link' || node.type === 'linkReference';
  const nextChildren: MdastNode[] = [];
  let changed = false;

  for (const child of node.children) {
    if (child.type === 'text' && typeof child.value === 'string') {
      const replacement = transformTextValue(child.value, attachmentDir, nextInsideLink);
      if (replacement) {
        nextChildren.push(...replacement);
        changed = true;
        continue;
      }
    } else {
      walk(child, attachmentDir, nextInsideLink);
    }
    nextChildren.push(child);
  }

  if (changed) {
    node.children = nextChildren;
  }
}

export default function remarkObsidian() {
  return (tree: MdastNode, vfile: VFileLike) => {
    const attachmentDir = vfile?.data?.astro?.frontmatter?.attachmentDir;
    walk(tree, attachmentDir, false);
  };
}
