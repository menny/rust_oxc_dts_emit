// Expression AST nodes, visitor maps, and recursive evaluator.
export interface LiteralNode {
  readonly type: "literal";
  readonly value: number;
}

export interface IdentifierNode {
  readonly type: "identifier";
  readonly name: string;
}

export interface BinaryNode {
  readonly type: "binary";
  readonly operator: "+" | "-" | "*" | "/";
  readonly left: ExprNode;
  readonly right: ExprNode;
}

export interface UnaryNode {
  readonly type: "unary";
  readonly operator: "-" | "+";
  readonly operand: ExprNode;
}

export type ExprNode = LiteralNode | IdentifierNode | BinaryNode | UnaryNode;

export type Environment = Readonly<Record<string, number>>;

export function evaluateExpr(node: ExprNode, env: Environment): number {
  switch (node.type) {
    case "literal":
      return node.value;
    case "identifier": {
      const value = env[node.name];
      if (value === undefined) {
        throw new ReferenceError(`Unknown identifier: ${node.name}`);
      }
      return value;
    }
    case "unary":
      return node.operator === "-" ? -evaluateExpr(node.operand, env) : evaluateExpr(node.operand, env);
    case "binary": {
      const left = evaluateExpr(node.left, env);
      const right = evaluateExpr(node.right, env);
      switch (node.operator) {
        case "+":
          return left + right;
        case "-":
          return left - right;
        case "*":
          return left * right;
        case "/":
          return left / right;
      }
    }
  }
}
