const closingDelimiter = alias(/[-_]?%>/, '%>');
const whitespace = /[\t-\r\p{Zs}\u2028\u2029\uFEFF]/u;

module.exports = grammar({
  name: 'eta',
  extras: () => [],

  rules: {
    template: ($) => repeat(choice($.directive, $.output_directive, $.content)),

    directive: ($) => seq(/<%[-_]?/, optional($.code), closingDelimiter),

    output_directive: ($) => seq(
      token(seq(/<%[-_]?/, repeat(whitespace), /[=~]/)),
      optional($.code),
      closingDelimiter,
    ),

    content: () => prec.right(repeat1(/[^<]+|<([^<%][^<]*)?/)),

    code: ($) => repeat1(choice(/[^'"`/%_-]+|[%/_-]/, $._string, $._block_comment)),

    // Eta resumes scanning at the closing star, so the slash can also open the next comment.
    _block_comment: () => seq('/*', repeat(choice(/[^*]+/, '*', '*/*')), '*/'),

    _string: () => choice(
      quotedString("'", /[^'\\\r\n]+/, /[^']+/),
      quotedString('"', /[^"\\\r\n]+/, /[^"]+/),
      firstCompleteLiteral('`', /[^`]+/, templateLiteral()),
    ),
  },
});

function quotedString(quote, text, interveningText) {
  const escape = seq('\\', choice(whitespace, /[a-zA-Z0-9_'"\\`]/));
  return firstCompleteLiteral(quote, interveningText, token(seq(quote, repeat(choice(text, escape)), quote)));
}

// Eta's singleQuoteReg, doubleQuoteReg and templateLitReg search forward from the first quote.
function firstCompleteLiteral(quote, interveningText, literal) {
  return seq(repeat(seq(quote, optional(interveningText))), literal);
}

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
