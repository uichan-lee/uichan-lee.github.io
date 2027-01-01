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
  position?: { start: { offset?: number }; end: { offset?: number } };
  data?: {
    hName?: string;
    hProperties?: Record<string, unknown>;
    hChildren?: unknown[];
  };
}

export interface HeadingLabelPart {
  type: 'text' | 'math';
  value: string;
}

interface VFileLike {
  value?: unknown;
  data?: {
    astro?: {
      frontmatter?: {
        title?: string;
        attachmentDir?: string;
        legacySlug?: string;
        /** Written by this plugin: heading labels in document order, with math kept as TeX. */
        tocLabels?: HeadingLabelPart[][];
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

/** Heading label split into text and TeX, so the TOC can render math instead of raw source. */
function headingLabel(node: MdastNode): HeadingLabelPart[] {
  const parts: HeadingLabelPart[] = [];
  const visit = (child: MdastNode) => {
    if (typeof child.value === 'string' && child.type !== 'html') {
      const type = child.type === 'inlineMath' ? 'math' : 'text';
      const last = parts[parts.length - 1];
      if (type === 'text' && last?.type === 'text') last.value += child.value;
      else parts.push({ type, value: child.value });
    } else {
      child.children?.forEach(visit);
    }
  };
  node.children?.forEach(visit);
  return parts;
}

function collectHeadingLabels(node: MdastNode, out: HeadingLabelPart[][] = []): HeadingLabelPart[][] {
  for (const child of node.children ?? []) {
    if (child.type === 'heading') out.push(headingLabel(child));
    else collectHeadingLabels(child, out);
  }
  return out;
}

/**
 * Give every embed without a custom alt a label from the section it illustrates.
 * Filenames such as "Pasted image 2025…" mean nothing to a screen reader.
 */
function labelUnnamedImages(tree: MdastNode): void {
  let section = '';
  const visit = (node: MdastNode) => {
    for (const child of node.children ?? []) {
      if (child.type === 'heading') {
        section = headingLabel(child)
          .filter((part) => part.type === 'text')
          .map((part) => part.value)
          .join(' ')
          .replace(/\s+/g, ' ')
          .trim();
      }
      if (child.type === 'image' && child.alt === '') {
        child.alt = section ? `Figure from the section “${section}”` : 'Figure';
      }
      visit(child);
    }
  };
  visit(tree);
}

function displayMathNode(tex: string): MdastNode {
  // Same shape remark-math produces for a fenced $$ block
  return {
    type: 'math',
    value: tex,
    data: {
      hName: 'pre',
      hChildren: [
        {
          type: 'element',
          tagName: 'code',
          properties: { className: ['language-math', 'math-display'] },
          children: [{ type: 'text', value: tex }],
        },
      ],
    },
  };
}

const isBlank = (node: MdastNode | undefined) =>
  !node || (node.type === 'text' && !(node.value ?? '').trim());

/** Obsidian shows a one-line `$$…$$` on its own line as display math; remark-math makes it inline. */
function promoteDisplayMath(node: MdastNode, source: string): void {
  if (!node.children) return;
  const out: MdastNode[] = [];
  for (const child of node.children) {
    if (child.type !== 'paragraph' || !child.children) {
      promoteDisplayMath(child, source);
      out.push(child);
      continue;
    }
    const kids = child.children;
    let run: MdastNode[] = [];
    const flush = () => {
      if (run.some((n) => !isBlank(n))) out.push({ ...child, children: run });
      run = [];
    };
    kids.forEach((kid, i) => {
      const start = kid.position?.start.offset;
      const prev = kids[i - 1];
      const next = kids[i + 1];
      const ownLine =
        (!prev || (prev.type === 'text' && /\n[ \t]*$/.test(prev.value ?? ''))) &&
        (!next || (next.type === 'text' && /^[ \t]*(\n|$)/.test(next.value ?? '')));
      if (
        kid.type === 'inlineMath' &&
        start !== undefined &&
        source.startsWith('$$', start) &&
        ownLine
      ) {
        flush();
        out.push(displayMathNode(kid.value ?? ''));
      } else {
        run.push(kid);
      }
    });
    if (run.length === kids.length) out.push(child);
    else flush();
  }
  node.children = out;
}

/** Obsidian keeps single line breaks; CommonMark folds them into spaces. */
function keepLineBreaks(node: MdastNode): void {
  if (!node.children || SKIP_CHILDREN_TYPES.has(node.type) || node.type === 'heading') return;
  const kids = node.children;
  const out: MdastNode[] = [];
  kids.forEach((child, i) => {
    if (child.type !== 'text' || !child.value?.includes('\n')) {
      keepLineBreaks(child);
      out.push(child);
      return;
    }
    const lines = child.value.split('\n');
    lines.forEach((line, j) => {
      if (j > 0) {
        // Images are block-level here, and leading/trailing breaks would only add empty lines.
        const before = lines[j - 1].trim() ? undefined : j === 1 ? kids[i - 1] : undefined;
        const after = line.trim() ? undefined : j === lines.length - 1 ? kids[i + 1] : undefined;
        const beforeOk = lines[j - 1].trim() || (before && before.type !== 'image');
        const afterOk = line.trim() || (after && after.type !== 'image');
        out.push(beforeOk && afterOk ? { type: 'break' } : { type: 'text', value: '\n' });
      }
      if (line) out.push({ type: 'text', value: line });
    });
  });
  node.children = out;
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
      if (!width && Number(dimMatch[1]) > 0) {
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
      // Reserve the final box before the lazy image loads; otherwise the page grows while
      // scrolling and anchor jumps miss. 42rem x 30rem mirrors .obsidian-embed-img in obsidian.css.
      const maxWidthRem = Math.min(42, (30 * dims.width) / dims.height);
      hProperties.style = `width: min(100%, ${dims.width}px, ${maxWidthRem.toFixed(2)}rem); height: auto;`;
    }
    return {
      type: 'image',
      url,
      alt: customAlt ?? '', // filled in by labelUnnamedImages()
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

    if (isArchiveNote) promoteDisplayMath(tree, String(vfile.value ?? ''));
    walk(tree, attachmentDir, false);
    if (isArchiveNote) {
      keepLineBreaks(tree);
      labelUnnamedImages(tree);
      if (fm) fm.tocLabels = collectHeadingLabels(tree);
    }
  };
}
