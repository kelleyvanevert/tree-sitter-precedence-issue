# Tree sitter precedence problem

In this small language, you can apply functions in an infix/postfix style using a colon `:`, like so:

```
arr :sum
// or:
arr :map print
```

The precedence of this notation is looser than binary expressions, so that these are the same:

```
arr :len + 4
(arr :len) + 4
```

There's also still regular function application, like:

```
print(3)
```

And then there's tuples like `(2, 3)` and such. In this simplifier version of the grammar, the parenthesized expression is enough to demonstrate the issue.

The problem is, that I want this:

```
arr :fold (2)
```

to be interpreted as applying `fold` to `arr` and `(2)` (the parenthesized expression, or in my larger language it could be a tuple), that is,

```
(postfix_call_expr
  (expr (identifier))
  (identifier)
  (expr (int_literal)))
```

However, it's now instead parsed as a call expression where `arr :fold` is the callee and `2` is the argument

```
(regular_call_expr
  (expr (postfix_call_expr (expr (identifier)) (identifier)))
  (expr (int_literal)))
```

The problem seems to lie in the `optional($.expr)` that is used in the `$.postfix_call_expr` rule to parse the right-hand side of the infix operation.

If I remove the `optional`, then the parses are like I want it. (Although then it can't be applied as postfix anymore.) But somehow, if the `optional` is there, Tree-sitter seems to prefer parsing `$.regular_call_expr` as the outer rule, instead of `$.parenthesized_expr` inside the `optional($.expr)`.


===

```
arr:len + 4;
// OK: (binary_expr (expr) (expr))

arr :fold;
// OK: (postfix_call_expr (expr) (identifier))

arr :fold 2;
// OK: (postfix_call_expr (expr) (identifier) (expr))

arr :fold (2);
// parses as: (regular_call_expr (postfix_call_expr) (expr))
// I want: (postfix_call_expr (expr) .. (parenthesized_expr))

arr :fold [2];
// parses as: (index_expr (expr (postfix_call_expr)) (int_literal))
// I want: (postfix_call_expr (expr) .. (list_expr))

if arr:len {
  3;
};
// OK: (if_expr (expr (postfix_call_expr)) (stmt))
```
