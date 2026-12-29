/**
 * @file Embedded Template grammar for tree-sitter
 * @author Max Brunsfeld <maxbrunsfeld@gmail.com>
 * @license MIT
 */

/// <reference types="@willbooster/web-tree-sitter/dsl" />
// @ts-check

const closingDelimiter = alias(/[-=_]?%>/, '%>');

module.exports = grammar({
  name: 'embedded_template',

  extras: _ => [],

  rules: {
    template: $ => repeat(choice(
      $.directive,
      $.output_directive,
      $.dash_directive,
      $.comment_directive,
      $.content,
    )),

    code: $ => repeat1($._chunk),

    _chunk: _ => /[^%][^%=_-]*|%|%%>/,

    content: _ => /(?:[^<]|<[^<%]|<%%)+|</,

    directive: $ => seq(alias(/<%[_|]?/, '<%'), $._tail),

    output_directive: $ => seq(alias(/<%\|?==?/, '<%='), $._tail),

    dash_directive: $ => seq('<%-', $._tail),

    _tail: $ => seq(optional($.code), closingDelimiter),

    comment_directive: $ => seq(
      '<%#',
      optional(alias($.code, $.comment)),
      closingDelimiter,
    ),
  },
});
