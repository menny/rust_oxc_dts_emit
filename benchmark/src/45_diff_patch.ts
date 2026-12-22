// Text diff hunk models, patch operations, and unified diff summaries.
export type DiffOperation = "equal" | "insert" | "delete";

export interface DiffSegment {
  readonly op: DiffOperation;
  readonly text: string;
}

export interface DiffHunk {
  readonly oldStart: number;
  readonly oldLines: number;
  readonly newStart: number;
  readonly newLines: number;
  readonly segments: readonly DiffSegment[];
}

export interface FilePatch {
  readonly oldPath: string;
  readonly newPath: string;
  readonly hunks: readonly DiffHunk[];
}

export interface DiffSummary {
  readonly filesChanged: number;
  readonly insertions: number;
  readonly deletions: number;
}

export function summarizePatches(patches: readonly FilePatch[]): DiffSummary {
  let insertions = 0;
  let deletions = 0;
  for (const patch of patches) {
    for (const hunk of patch.hunks) {
      for (const seg of hunk.segments) {
        if (seg.op === "insert") insertions += 1;
        if (seg.op === "delete") deletions += 1;
      }
    }
  }
  return { filesChanged: patches.length, insertions, deletions };
}
