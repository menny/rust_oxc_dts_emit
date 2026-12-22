// 2D and 3D geometry interfaces, classes, and calculations.
export interface Point2D {
  readonly x: number;
  readonly y: number;
}

export interface Point3D extends Point2D {
  readonly z: number;
}

export interface BoundingBox {
  min: Point2D;
  max: Point2D;
}

type VectorTuple = readonly [number, number];

export class Vector2 implements Point2D {
  public readonly x: number;
  public readonly y: number;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
  }

  public add(other: Point2D): Vector2 {
    return new Vector2(this.x + other.x, this.y + other.y);
  }

  public scale(factor: number): Vector2 {
    return new Vector2(this.x * factor, this.y * factor);
  }

  public magnitude(): number {
    return Math.hypot(this.x, this.y);
  }

  public toTuple(): VectorTuple {
    return [this.x, this.y];
  }

  public static zero(): Vector2 {
    return new Vector2(0, 0);
  }
}

function dotRaw(a: Point2D, b: Point2D) {
  return a.x * b.x + a.y * b.y;
}

export function dotProduct(a: Point2D, b: Point2D): number {
  return dotRaw(a, b);
}

export function distance(a: Point2D, b: Point2D): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}
