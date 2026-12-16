import type { IEvent } from "./event";

export type JoinEventValues = {
  name: string;
  email: string;
};

export interface IJoinedEvent {
  _id?: string;
  eventId: string;
  event: IEvent;
  user: JoinEventValues;
  joinedAt: string;
}
