interface HastNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

// Accepts loose markers found in the notes too: "[! NOTE]", "[!Bottom Line]", "[!Definition: Sample]"
const CALLOUT_PREFIX_RE = /^\s*\[!\s*([^\]\n]+?)\s*\]([+-])?(?:[ \t]+)?/;

function parseMarker(marker: string): { type: string; title: string } {
  if (/^[a-zA-Z0-9_-]+$/.test(marker)) {
    return { type: marker.toLowerCase(), title: capitalize(marker.toLowerCase()) };
  }
  const typed = marker.match(/^([a-zA-Z0-9_-]+):\s*(.+)$/);
  return typed ? { type: typed[1].toLowerCase(), title: marker } : { type: 'note', title: marker };
}

type CalloutFamily = 'note' | 'tip' | 'question' | 'example' | 'definition' | 'important' | 'warning';

function mapCalloutFamily(type: string): CalloutFamily {
  switch (type) {
    case 'note':
    case 'info':
    case 'information':
    case 'summary':
    case 'facts':
    case 'list':
      return 'note';
    case 'tip':
    case 'hint':
    case 'practice':
      return 'tip';
    case 'question':
    case 'faq':
      return 'question';
    case 'example':
      return 'example';
    case 'definition':
      return 'definition';
    case 'important':
      return 'important';
    case 'warning':
    case 'caution':
    case 'danger':
      return 'warning';
    default:
      return 'note';
  }
}

function capitalize(str: string): string {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function isWhitespaceText(node: HastNode): boolean {
  return node.type === 'text' && (!node.value || node.value.trim() === '');
}

function hasMeaningfulContent(nodes: HastNode[]): boolean {
  return nodes.some((node) => !isWhitespaceText(node));
}

function trimLeadingText(nodes: HastNode[]): HastNode[] {
  const out = [...nodes];
  while (out.length > 0) {
    const first = out[0];
    if (first.type === 'text') {
      const trimmed = (first.value ?? '').replace(/^\s+/, '');
      if (!trimmed) {
        out.shift();
        continue;
      }
      out[0] = { ...first, value: trimmed };
      break;
    }
    break;
  }
  return out;
}

function trimTrailingText(nodes: HastNode[]): HastNode[] {
  const out = [...nodes];
  while (out.length > 0) {
    const last = out[out.length - 1];
    if (last.type === 'text') {
      const trimmed = (last.value ?? '').replace(/\s+$/, '');
      if (!trimmed) {
        out.pop();
        continue;
      }
      out[out.length - 1] = { ...last, value: trimmed };
      break;
    }
    break;
  }
  return out;
}

function transformBlockquote(node: HastNode): HastNode | null {
  if (node.type !== 'element' || node.tagName !== 'blockquote' || !Array.isArray(node.children)) {
    return null;
  }

  const firstElIndex = node.children.findIndex((child) => child.type === 'element');
  if (firstElIndex === -1) return null;

  const firstP = node.children[firstElIndex];
  if (firstP.tagName !== 'p' || !Array.isArray(firstP.children) || firstP.children.length === 0) {
    return null;
  }

  const firstChild = firstP.children[0];
  if (firstChild.type !== 'text' || typeof firstChild.value !== 'string') {
    return null;
  }

  const match = firstChild.value.match(CALLOUT_PREFIX_RE);
  if (!match) return null;

  const { type: rawType, title: defaultTitle } = parseMarker(match[1]);
  const foldMarker = match[2] ?? '';
  const family = mapCalloutFamily(rawType);

  const afterPrefixText = firstChild.value.slice(match[0].length);
  const workingChildren: HastNode[] = [
    ...(afterPrefixText ? [{ type: 'text', value: afterPrefixText }] : []),
    ...firstP.children.slice(1),
  ];

  // Split title and inline body at first newline or <br>
  const titleNodes: HastNode[] = [];
  const restNodes: HastNode[] = [];
  let splitDone = false;

  for (const child of workingChildren) {
    if (splitDone) {
      restNodes.push(child);
      continue;
    }

    if (child.type === 'element' && child.tagName === 'br') {
      splitDone = true;
      continue;
    }

    if (child.type === 'text' && typeof child.value === 'string') {
      const nlIdx = child.value.indexOf('\n');
      if (nlIdx !== -1) {
        const before = child.value.slice(0, nlIdx);
        const after = child.value.slice(nlIdx + 1);
        if (before) titleNodes.push({ type: 'text', value: before });
        if (after) restNodes.push({ type: 'text', value: after });
        splitDone = true;
        continue;
      }
    }

    titleNodes.push(child);
  }

  const cleanTitleNodes = trimTrailingText(trimLeadingText(titleNodes));
  const finalTitleNodes: HastNode[] = hasMeaningfulContent(cleanTitleNodes)
    ? cleanTitleNodes
    : [{ type: 'text', value: defaultTitle }];

  const bodyChildren: HastNode[] = [];
  const cleanRestNodes = trimLeadingText(restNodes);
  if (hasMeaningfulContent(cleanRestNodes)) {
    bodyChildren.push({
      type: 'element',
      tagName: 'p',
      properties: {},
      children: cleanRestNodes,
    });
  }

  for (let i = firstElIndex + 1; i < node.children.length; i++) {
    const sibling = node.children[i];
    if (!isWhitespaceText(sibling)) {
      bodyChildren.push(sibling);
    }
  }

  const hasBody = bodyChildren.length > 0;
  const isCollapsible = Boolean(foldMarker) && hasBody;

  const headNode: HastNode = {
    type: 'element',
    tagName: isCollapsible ? 'summary' : 'div',
    properties: {
      className: ['obsidian-callout__head'],
    },
    children: [
      {
        type: 'element',
        tagName: 'span',
        properties: { className: ['obsidian-callout__eyebrow'] },
        children: [{ type: 'text', value: rawType.toUpperCase() }],
      },
      {
        type: 'element',
        tagName: 'span',
        properties: { className: ['obsidian-callout__title'] },
        children: finalTitleNodes,
      },
    ],
  };

  const containerChildren: HastNode[] = [headNode];
  if (hasBody) {
    containerChildren.push({
      type: 'element',
      tagName: 'div',
      properties: { className: ['obsidian-callout__body'] },
      children: bodyChildren,
    });
  }

  const containerProps: Record<string, unknown> = {
    className: ['obsidian-callout', `obsidian-callout--${family}`],
    dataCallout: rawType,
  };
  if (isCollapsible && foldMarker === '+') {
    containerProps.open = true;
  }

  return {
    type: 'element',
    tagName: isCollapsible ? 'details' : 'aside',
    properties: containerProps,
    children: containerChildren,
  };
}

function walk(node: HastNode): void {
  if (!Array.isArray(node.children)) return;

  for (let i = 0; i < node.children.length; i++) {
    const child = node.children[i];
    // Bottom-up recursion so nested callouts are handled automatically
    walk(child);
    const transformed = transformBlockquote(child);
    if (transformed) {
      node.children[i] = transformed;
    }
  }
}

const LONG_INLINE_MATH = 36;

function hastText(node: HastNode): string {
  return node.value ?? (node.children ?? []).map(hastText).join('');
}

/**
 * KaTeX never wraps inside one formula, so a long inline formula is wider than a phone screen.
 * Mark those few so that CSS can let them scroll without touching ordinary inline math.
 */
function markLongInlineMath(node: HastNode, inDisplay = false): void {
  const classes = Array.isArray(node.properties?.className) ? node.properties.className : [];
  const display = inDisplay || classes.includes('katex-display');
  if (!display && classes.includes('katex')) {
    const visual = node.children?.find(
      (c) => Array.isArray(c.properties?.className) && c.properties.className.includes('katex-html'),
    );
    if (visual && hastText(visual).length >= LONG_INLINE_MATH) classes.push('katex--long');
    return;
  }
  for (const child of node.children ?? []) markLongInlineMath(child, display);
}

export default function rehypeObsidianCallouts() {
  return (tree: HastNode) => {
    walk(tree);
    markLongInlineMath(tree);
  };
}
