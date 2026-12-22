// Generic n-ary tree structure with visitor callbacks.
export interface TreeNode<T> {
  readonly id: string;
  readonly value: T;
  readonly children: readonly TreeNode<T>[];
}

export type TreeVisitor<T> = (node: TreeNode<T>, depth: number) => void;

export interface TreeStats {
  readonly nodeCount: number;
  readonly maxDepth: number;
  readonly leafCount: number;
}

export function walkPreOrder<T>(node: TreeNode<T>, visitor: TreeVisitor<T>, depth: number = 0): void {
  visitor(node, depth);
  for (const child of node.children) {
    walkPreOrder(child, visitor, depth + 1);
  }
}

export function mapTree<T, U>(node: TreeNode<T>, fn: (value: T) => U): TreeNode<U> {
  return {
    id: node.id,
    value: fn(node.value),
    children: node.children.map((child) => mapTree(child, fn)),
  };
}

export function computeTreeStats<T>(root: TreeNode<T>): TreeStats {
  let nodeCount = 0;
  let maxDepth = 0;
  let leafCount = 0;
  walkPreOrder(root, (node, depth) => {
    nodeCount += 1;
    maxDepth = Math.max(maxDepth, depth);
    if (node.children.length === 0) {
      leafCount += 1;
    }
  });
  return { nodeCount, maxDepth, leafCount };
}

export function findNode<T>(root: TreeNode<T>, predicate: (value: T) => boolean): TreeNode<T> | null {
  if (predicate(root.value)) {
    return root;
  }
  for (const child of root.children) {
    const found = findNode(child, predicate);
    if (found) {
      return found;
    }
  }
  return null;
}
