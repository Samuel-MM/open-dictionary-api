const TREE_HEADER = 'Etymology tree';
const MAX_TREE_LINE_LENGTH = 80;
const TREE_LEAF = /^English \S+(?: \S+){0,2}$/;

function looksLikeProse(line: string): boolean {
  return line.length > MAX_TREE_LINE_LENGTH || line.includes('. ');
}

function treeEnd(lines: readonly string[]): number {
  let end = 0;
  for (let index = 1; index < lines.length - 1; index++) {
    const line = lines[index]?.trim() ?? '';
    if (looksLikeProse(line)) break;
    if (TREE_LEAF.test(line)) end = index;
  }
  return end;
}

export function cleanEtymology(text: string | undefined): string | undefined {
  if (text === undefined) return undefined;
  const lines = text.split('\n');
  if (lines[0]?.trim() === TREE_HEADER) lines.splice(0, treeEnd(lines) + 1);
  const cleaned = lines.join('\n').trim();
  return cleaned === '' ? undefined : cleaned;
}
