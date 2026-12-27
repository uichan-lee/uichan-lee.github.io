import fs from 'node:fs';
import path from 'node:path';

interface MdastNode {
  type: string;
  depth?: number;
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
        title?: string;
        attachmentDir?: string;
        legacySlug?: string;
      };
    };
  };
}

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');
const dimCache = new Map<string, { width: number; height: number } | null>();

function readImageDimensions(diskPath: string): { width: number; height: number } | null {
  if (dimCache.has(diskPath)) return dimCache.get(diskPath) ?? null;
  try {
    if (!fs.existsSync(diskPath)) {
      dimCache.set(diskPath, null);
      return null;
    }
    const fd = fs.openSync(diskPath, 'r');
    const buf = Buffer.alloc(64);
    const bytesRead = fs.readSync(fd, buf, 0, 64, 0);
    fs.closeSync(fd);
    if (bytesRead < 30) {
      dimCache.set(diskPath, null);
      return null;
    }

    // WebP (RIFF....WEBP)
    if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
      const chunk = buf.toString('ascii', 12, 16);
      if (chunk === 'VP8X' && bytesRead >= 30) {
        const w = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
        const h = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
        const res = { width: w, height: h };
        dimCache.set(diskPath, res);
        return res;
      }
      if (chunk === 'VP8 ' && bytesRead >= 30) {
        const w = buf.readUInt16LE(26) & 0x3fff;
        const h = buf.readUInt16LE(28) & 0x3fff;
        const res = { width: w, height: h };
        dimCache.set(diskPath, res);
        return res;
      }
      if (chunk === 'VP8L' && bytesRead >= 25) {
        const bits = buf.readUInt32LE(21);
        const w = (bits & 0x3fff) + 1;
        const h = ((bits >> 14) & 0x3fff) + 1;
        const res = { width: w, height: h };
        dimCache.set(diskPath, res);
        return res;
      }
    }

    // PNG
    if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
      const res = { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
      dimCache.set(diskPath, res);
      return res;
    }
  } catch {
    // ignore
  }
  dimCache.set(diskPath, null);
  return null;
}

function extractPlainText(node: MdastNode): string {
  if (typeof node.value === 'string') return node.value;
  if (!Array.isArray(node.children)) return '';
  return node.children.map(extractPlainText).join('');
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

  let resolvedFileName = fileName;
  if (attachmentDir && /\.png$/i.test(fileName)) {
    const webpCandidate = fileName.replace(/\.png$/i, '.webp');
    const webpDisk = path.join(PUBLIC_DIR, 'archive-attachments', attachmentDir, webpCandidate);
    if (fs.existsSync(webpDisk)) {
      resolvedFileName = webpCandidate;
    }
  }

  const encodedFile = encodeURIComponent(resolvedFileName);
  const url = attachmentDir
    ? `/archive-attachments/${attachmentDir}/${encodedFile}`
    : `/assets/${encodedFile}`;

  if (IMAGE_EXT_RE.test(resolvedFileName)) {
    const hProperties: Record<string, unknown> = {
      loading: 'lazy',
      decoding: 'async',
      className: ['obsidian-embed-img'],
    };

    const diskPath = attachmentDir
      ? path.join(PUBLIC_DIR, 'archive-attachments', attachmentDir, resolvedFileName)
      : path.join(PUBLIC_DIR, 'assets', resolvedFileName);
    const dims = readImageDimensions(diskPath);

    if (width) {
      hProperties.style = `width: min(100%, ${width}px); height: auto;`;
      hProperties.width = Number(width);
      if (height) {
        hProperties.height = Number(height);
      } else if (dims) {
        hProperties.height = Math.round((Number(width) * dims.height) / dims.width);
      }
    } else if (dims) {
      hProperties.width = dims.width;
      hProperties.height = dims.height;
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
    const fm = vfile?.data?.astro?.frontmatter;
    const attachmentDir = fm?.attachmentDir;
    const isArchiveNote = Boolean(fm?.legacySlug || attachmentDir);
    const fmTitle = typeof fm?.title === 'string' ? fm.title.trim().toLowerCase() : '';

    // For archive notes, remove a leading duplicate H1 title and shift all headings down by +1
    // whenever any body H1 remains, preserving relative H1 -> H2 -> H3 nesting hierarchy.
    if (isArchiveNote && Array.isArray(tree.children)) {
      const first = tree.children[0];
      if (first && first.type === 'heading' && first.depth === 1) {
        const headingText = extractPlainText(first).trim().toLowerCase();
        if (fmTitle && headingText === fmTitle) {
          tree.children.shift();
        }
      }
      const hasBodyH1 = tree.children.some(
        (child) => child.type === 'heading' && child.depth === 1,
      );
      if (hasBodyH1) {
        for (const child of tree.children) {
          if (child.type === 'heading' && typeof child.depth === 'number') {
            child.depth = Math.min(6, child.depth + 1);
          }
        }
      }
    }

    walk(tree, attachmentDir, false);
  };
}
