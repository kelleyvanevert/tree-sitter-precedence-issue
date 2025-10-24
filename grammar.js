/**
 * @file PrecedenceQuestion grammar for tree-sitter
 * @author Kelley van Evert <hello@klve.nl>
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

// prettier-ignore
module.exports = grammar({
  name: "precedence_question",

  extras: $ => [
    /\s/,
    $.line_comment,
  ],

  word: $ => $.identifier,

  rules: {
    source_file: $ => repeat($.stmt),

    identifier: $ => /[a-z]+/,

    stmt: $ => choice(
      seq($.expr, ";"),
    ),

    expr: $ => choice(
      $.parenthesized_expr,
      $.identifier,
      $.int_literal,
      $.postfix_call_expr,
      $.binary_expr,
      $.regular_call_expr,
      $.if_expr,
      $.list_expr,
      $.index_expr,
    ),

    parenthesized_expr: $ => seq("(", $.expr, ")"),

    int_literal: $ => /[0-9]+/,

    binary_expr: $ => prec.left(10, seq(
      $.expr,
      "+",
      $.expr,
    )),

    postfix_call_expr: $ => prec.left(30, seq(
      $.expr,
      ":", $.identifier,
      optional($.expr), // <-- this is where the problem arises
    )),

    regular_call_expr: $ => prec.left(20, seq(
      $.expr,
      "(", listElements($.expr), ")"
    )),

    list_expr: $ => seq("[", listElements($.expr), "]"),

    index_expr: $ => prec.left(20, seq(
      $.expr,
      "[", $.int_literal, "]"
    )),

    if_expr: $ => seq(
      "if", $.expr,
      "{", repeat($.stmt), "}",
    ),

    line_comment: $ => seq(
      "//",
      token.immediate(prec(1, /.*/)),
    ),
  }
});

function sepBy1(sep, rule) {
  return seq(rule, repeat(seq(sep, rule)));
}

function sepBy(sep, rule) {
  return optional(sepBy1(sep, rule));
}

function listElements(rule, sep = ",") {
  return optional(seq(sepBy1(sep, rule), optional(sep)));
}
