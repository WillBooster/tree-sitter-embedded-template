/**
 * @file Embedded Template grammar for tree-sitter
 * @author Max Brunsfeld <maxbrunsfeld@gmail.com>
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

const closingDelimiter = alias(/[-=_]?%>/, '%>');

module.exports = grammar({
  name: 'embedded_template',

  extras: _ => [],

  rules: {
    template: $ => repeat(choice(
      $.directive,
      $.output_directive,
      $.comment_directive,
      $.content,
    )),

    code: _ => repeat1(/[^%][^%=_-]*|%|%%>/),

    content: _ => prec.right(repeat1(/([^<]|<[^<%])+|<|<%%/)),

    directive: $ => seq(
      alias(/<%[_|]?/, '<%'),
      optional($.code),
      closingDelimiter,
    ),

    output_directive: $ => seq(
      alias(/<%(\|?==?|-)/, '<%='),
      optional($.code),
      closingDelimiter,
    ),

    comment_directive: $ => seq(
      '<%#',
      optional(alias($.code, $.comment)),
      closingDelimiter,
    ),
  },
});
