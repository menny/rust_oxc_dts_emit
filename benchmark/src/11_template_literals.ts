// Template literal types for events, routes, and CSS tokens.
export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
export type ApiVersion = "v1" | "v2";
export type RoutePath = `/${string}`;
export type EndpointKey = `${HttpMethod} /api/${ApiVersion}${RoutePath}`;

export type Domain = "user" | "order" | "billing";
export type Action = "created" | "updated" | "deleted";
export type EventTopic = `${Domain}.${Action}`;
export type HandlerName<T extends string> = `on${Capitalize<T>}`;

export type ColorName = "red" | "blue" | "green" | "slate";
export type ColorShade = 100 | 200 | 500 | 700 | 900;
export type ColorToken = `${ColorName}-${ColorShade}`;

export type Split<S extends string, D extends string> = S extends `${infer Head}${D}${infer Tail}`
  ? [Head, ...Split<Tail, D>]
  : S extends ""
    ? []
    : [S];

export interface RouteDescriptor {
  readonly key: EndpointKey;
  readonly summary: string;
}

const internalPrefix = "/api/v2";

export function makeTopic(domain: Domain, action: Action): EventTopic {
  return `${domain}.${action}`;
}

export function buildEndpoint(method: HttpMethod, version: ApiVersion, path: RoutePath): EndpointKey {
  return `${method} /api/${version}${path}`;
}

export function defaultPrefix(): string {
  return internalPrefix;
}
