// Directed weighted graph representation and traversal algorithms.
export interface GraphEdge<W = number> {
  readonly from: string;
  readonly to: string;
  readonly weight: W;
}

export interface TraversalResult {
  readonly visited: readonly string[];
  readonly parentMap: Readonly<Record<string, string | null>>;
}

export class DirectedGraph<W = number> {
  private readonly adjacency: Map<string, GraphEdge<W>[]> = new Map();

  public addNode(id: string): void {
    if (!this.adjacency.has(id)) {
      this.adjacency.set(id, []);
    }
  }

  public addEdge(from: string, to: string, weight: W): void {
    this.addNode(from);
    this.addNode(to);
    this.adjacency.get(from)?.push({ from, to, weight });
  }

  public neighbors(id: string): readonly GraphEdge<W>[] {
    return this.adjacency.get(id) ?? [];
  }

  public bfs(start: string): TraversalResult {
    const queue: string[] = [start];
    const visited: string[] = [];
    const seen = new Set<string>([start]);
    const parentMap: Record<string, string | null> = { [start]: null };

    while (queue.length > 0) {
      const node = queue.shift()!;
      visited.push(node);
      for (const edge of this.neighbors(node)) {
        if (!seen.has(edge.to)) {
          seen.add(edge.to);
          parentMap[edge.to] = node;
          queue.push(edge.to);
        }
      }
    }

    return { visited, parentMap };
  }
}

export function reconstructPath(
  parentMap: Readonly<Record<string, string | null>>,
  target: string,
): string[] {
  const path: string[] = [];
  let cursor: string | null = target;
  while (cursor !== null) {
    path.unshift(cursor);
    cursor = parentMap[cursor] ?? null;
  }
  return path;
}
