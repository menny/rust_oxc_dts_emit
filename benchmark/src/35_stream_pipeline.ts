// Transform pipeline stages and streaming backpressure interfaces.
export interface StreamChunk<T> {
  readonly sequence: number;
  readonly payload: T;
  readonly endOfStream: boolean;
}

export type TransformFn<In, Out> = (chunk: In) => Out | Promise<Out>;
export type FilterFn<T> = (chunk: T) => boolean | Promise<boolean>;

export interface PipelineStage<In, Out> {
  readonly name: string;
  process(input: In): Promise<Out | null>;
}

export interface PipelineMetrics {
  readonly received: number;
  readonly emitted: number;
  readonly dropped: number;
}

export function mapStage<In, Out>(name: string, fn: TransformFn<In, Out>): PipelineStage<In, Out> {
  return {
    name,
    async process(input: In): Promise<Out | null> {
      return await fn(input);
    },
  };
}

export function filterStage<T>(name: string, predicate: FilterFn<T>): PipelineStage<T, T> {
  return {
    name,
    async process(input: T): Promise<T | null> {
      return (await predicate(input)) ? input : null;
    },
  };
}
