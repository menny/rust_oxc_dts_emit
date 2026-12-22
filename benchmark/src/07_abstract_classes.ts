// Abstract base classes, inheritance hierarchies, and protected members.
export interface Serializable {
  serialize(): string;
}

export abstract class DomainEvent implements Serializable {
  public readonly occurredAt: Date;
  public readonly eventId: string;

  protected constructor(eventId: string, occurredAt: Date = new Date()) {
    this.eventId = eventId;
    this.occurredAt = occurredAt;
  }

  public abstract readonly eventName: string;
  protected abstract payload(): Record<string, unknown>;

  public serialize(): string {
    return JSON.stringify({
      id: this.eventId,
      name: this.eventName,
      at: this.occurredAt.toISOString(),
      payload: this.payload(),
    });
  }
}

export class UserCreatedEvent extends DomainEvent {
  public readonly eventName: string = "user.created";
  public readonly userId: string;
  public readonly email: string;

  constructor(eventId: string, userId: string, email: string) {
    super(eventId);
    this.userId = userId;
    this.email = email;
  }

  protected override payload(): Record<string, unknown> {
    return { userId: this.userId, email: this.email };
  }
}

class InternalEventBuffer {
  private readonly items: DomainEvent[] = [];
  add(event: DomainEvent) {
    this.items.push(event);
  }
  drain() {
    return this.items.splice(0, this.items.length);
  }
}

export function serializeBatch(events: readonly DomainEvent[]): string[] {
  const buffer = new InternalEventBuffer();
  events.forEach((e) => buffer.add(e));
  return buffer.drain().map((e) => e.serialize());
}
