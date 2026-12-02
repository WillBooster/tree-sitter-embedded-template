module.exports = grammar({
  name: 'eta',
  extras: () => [],

  rules: {
    template: ($) => repeat(choice($.directive, $.output_directive, $.content)),

    directive: ($) => seq(/<%[-_]?/, optional($.code), choice('%>', '-%>', '_%>')),

    output_directive: ($) => seq(/<%[-_]?[\t-\r \p{Zs}\u2028\u2029\uFEFF]*[=~]/, optional($.code), choice('%>', '-%>', '_%>')),

    content: () => prec.right(repeat1(/[^<]+|<([^<%][^<]*)?/)),

    code: ($) => repeat1(choice(/[^'"`/%_-]+|[%/_-]/, $._string, $._block_comment)),

    _block_comment: () => seq('/*', repeat(choice(/[^*]+/, '*')), '*/'),

    _string: ($) => choice(
      /'(?:[^'\\]|\\[\s\S])*'/,
      /"(?:[^"\\]|\\[\s\S])*"/,
      seq('`', repeat(choice(/[^`\\$]+/, /\\[\s\S]/, '$', seq('${', $._expression, '}'))), '`'),
    ),

    _expression: ($) => repeat1(choice(
      /[^'"`/{\}]+/, '/', $._string, $._block_comment, seq('{', optional($._expression), '}'),
    )),
  },
});
