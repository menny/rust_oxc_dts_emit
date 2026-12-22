// Dense numeric matrix class and basic linear algebra helpers.
export interface MatrixShape {
  readonly rows: number;
  readonly cols: number;
}

export class Matrix {
  public readonly rows: number;
  public readonly cols: number;
  private readonly data: Float64Array;

  constructor(rows: number, cols: number, initial: number = 0) {
    this.rows = rows;
    this.cols = cols;
    this.data = new Float64Array(rows * cols);
    if (initial !== 0) {
      this.data.fill(initial);
    }
  }

  public get shape(): MatrixShape {
    return { rows: this.rows, cols: this.cols };
  }

  public at(row: number, col: number): number {
    return this.data[row * this.cols + col];
  }

  public set(row: number, col: number, value: number): void {
    this.data[row * this.cols + col] = value;
  }

  public transpose(): Matrix {
    const result = new Matrix(this.cols, this.rows);
    for (let r = 0; r < this.rows; r += 1) {
      for (let c = 0; c < this.cols; c += 1) {
        result.set(c, r, this.at(r, c));
      }
    }
    return result;
  }

  public static identity(size: number): Matrix {
    const mat = new Matrix(size, size);
    for (let i = 0; i < size; i += 1) {
      mat.set(i, i, 1);
    }
    return mat;
  }
}

export function multiplyMatrices(a: Matrix, b: Matrix): Matrix {
  if (a.cols !== b.rows) {
    throw new Error("Incompatible matrix dimensions");
  }
  const out = new Matrix(a.rows, b.cols);
  for (let r = 0; r < a.rows; r += 1) {
    for (let c = 0; c < b.cols; c += 1) {
      let sum = 0;
      for (let k = 0; k < a.cols; k += 1) {
        sum += a.at(r, k) * b.at(k, c);
      }
      out.set(r, c, sum);
    }
  }
  return out;
}
