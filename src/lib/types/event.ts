export interface IEvent {
  _id?: string;
  id?: string | number;
  title: string;
  description: string;
  eventType?: string;
  category?: string;
  event_type?: string;
  thumbnailImageUrl?: string;
  thumbnailImage?: string;
  thumbnail_image_url?: string;
  image?: string;
  location: string;
  eventDate?: string;
  date?: string;
  event_date?: string;
  creatorEmail?: string;
  creatorName?: string;
  createdAt?: string;
}

export type EventField =
  | "title"
  | "description"
  | "eventType"
  | "thumbnailImageUrl"
  | "location"
  | "eventDate";

export type EventFormValues = Record<EventField, string>;

export type EventFormErrors = Partial<Record<EventField, string>>;

export type SubmitStatus = "idle" | "submitting" | "success" | "error";

export type Notice = {
  type: "success" | "error";
  message: string;
};
