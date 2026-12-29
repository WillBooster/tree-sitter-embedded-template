import path from 'node:path';

import { Language, Parser } from '@willbooster/web-tree-sitter';
import { afterAll, expect, test } from 'vitest';

await Parser.init();
const parser = new Parser();
parser.setLanguage(await Language.load(path.resolve(import.meta.dirname, '../../tree-sitter-embedded_template.wasm')));
afterAll(() => parser.delete());

test('distinguishes dash openers from equals openers and keeps trimming markers outside code', () => {
  const tree = parser.parse('<%= user_name _%><%- html _%><%= user_name %><%- if visible -%><%- end -%>');
  try {
    expect(tree?.rootNode.hasError).toBe(false);
    expect(
      tree?.rootNode.namedChildren.map((node) => [
        node.type,
        node.firstChild?.type,
        node.firstChild?.text,
        node.namedChildren.map((child) => child.text),
        node.lastChild?.text,
      ])
    ).toEqual([
      ['output_directive', '<%=', '<%=', [' user_name '], '_%>'],
      ['dash_directive', '<%-', '<%-', [' html '], '_%>'],
      ['output_directive', '<%=', '<%=', [' user_name '], '%>'],
      ['dash_directive', '<%-', '<%-', [' if visible '], '-%>'],
      ['dash_directive', '<%-', '<%-', [' end '], '-%>'],
    ]);
  } finally {
    tree?.delete();
  }
});

test('keeps trimming markers outside comment and statement bodies', () => {
  const tree = parser.parse(
    '<%# first -%>text<%# second _%><%# third =%><% value = 7 =%><%= value %><%~mask; audit(mask) %>'
  );
  try {
    expect(tree?.rootNode.hasError).toBe(false);
    expect(
      tree?.rootNode.namedChildren.map((node) => [
        node.type,
        node.namedChildren.map((child) => child.text),
        node.lastChild?.text,
      ])
    ).toEqual([
      ['comment_directive', [' first '], '-%>'],
      ['content', [], undefined],
      ['comment_directive', [' second '], '_%>'],
      ['comment_directive', [' third '], '=%>'],
      ['directive', [' value = 7 '], '=%>'],
      ['output_directive', [' value '], '%>'],
      ['directive', ['~mask; audit(mask) '], '%>'],
    ]);
  } finally {
    tree?.delete();
  }
});

test('preserves a literal less-than sign before a directive and recognizes escaped delimiters', () => {
  const tree = parser.parse(
    '<script>if (a < b && c < d) {}</script><<%= x === 0 ? a % 2 : b - 1 %> <%% <% y ====%><% z %%> w %>'
  );
  try {
    expect(tree?.rootNode.hasError).toBe(false);
    expect(
      tree?.rootNode.namedChildren.map((node) => [node.type, node.text, node.namedChildren.map((child) => child.text)])
    ).toEqual([
      ['content', '<script>if (a < b && c < d) {}</script>', []],
      ['content', '<', []],
      ['output_directive', '<%= x === 0 ? a % 2 : b - 1 %>', [' x === 0 ? a % 2 : b - 1 ']],
      ['content', ' <%% ', []],
      ['directive', '<% y ====%>', [' y ===']],
      ['directive', '<% z %%> w %>', [' z %%> w ']],
    ]);
  } finally {
    tree?.delete();
  }
});
