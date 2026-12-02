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
      $._template_literal,
    ),

    // Eta searches forward from a backtick for its first complete templateLitReg match.
    _template_literal: () => seq(repeat(seq('`', optional(/[^`]+/))), templateLiteral()),
  },
});

function templateLiteral() {
  const escaped = /\\[\s\S]/;
  // Eta's templateLitReg permits opening braces inside its innermost group.
  const substitution = /\{(?:[^{}]|\{(?:[^{}]|\{[^}]*\})*\})*\}/;
  return token(seq(
    '`',
    repeat(choice(/[^`\\$]+/, escaped, seq(/\$+/, choice(/[^`\\${]/, escaped, substitution)))),
    /\$*`/,
  ));
}
