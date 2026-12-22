// Typed HTTP client abstractions and request/response builders.
export type HttpVerb = "GET" | "HEAD" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface HttpHeaders {
  readonly [name: string]: string;
}

export interface HttpRequest<TBody = unknown> {
  readonly method: HttpVerb;
  readonly url: string;
  readonly headers: HttpHeaders;
  readonly body?: TBody;
  readonly timeoutMs?: number;
}

export interface HttpResponse<TData = unknown> {
  readonly status: number;
  readonly statusText: string;
  readonly headers: HttpHeaders;
  readonly data: TData;
}

export interface Interceptor<T> {
  readonly onFulfilled: (value: T) => T | Promise<T>;
  readonly onRejected?: (error: unknown) => unknown;
}

export interface HttpClient {
  request<TData, TBody = unknown>(req: HttpRequest<TBody>): Promise<HttpResponse<TData>>;
  get<TData>(url: string, headers?: HttpHeaders): Promise<HttpResponse<TData>>;
  post<TData, TBody>(url: string, body: TBody, headers?: HttpHeaders): Promise<HttpResponse<TData>>;
}

function mergeHeaders(base: HttpHeaders, extra?: HttpHeaders): HttpHeaders {
  return extra ? { ...base, ...extra } : { ...base };
}

export class RequestBuilder<TBody = undefined> {
  private method: HttpVerb = "GET";
  private headers: HttpHeaders = {};
  private bodyValue?: TBody;
  private timeout?: number;
  private readonly url: string;

  constructor(url: string) {
    this.url = url;
  }

  public withMethod(method: HttpVerb): this {
    this.method = method;
    return this;
  }

  public withHeaders(headers: HttpHeaders): this {
    this.headers = mergeHeaders(this.headers, headers);
    return this;
  }

  public withBody<NextBody>(body: NextBody): RequestBuilder<NextBody> {
    const next = new RequestBuilder<NextBody>(this.url);
    next.method = this.method;
    next.headers = this.headers;
    next.bodyValue = body;
    next.timeout = this.timeout;
    return next;
  }

  public build(): HttpRequest<TBody> {
    return {
      method: this.method,
      url: this.url,
      headers: this.headers,
      body: this.bodyValue,
      timeoutMs: this.timeout,
    };
  }
}
