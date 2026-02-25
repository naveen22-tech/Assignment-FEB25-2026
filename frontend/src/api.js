import { v4 as uuid } from "uuid";

export function getSessionId() {
  let id = localStorage.getItem("sessionId");
  if (!id) {
    id = uuid();
    localStorage.setItem("sessionId", id);
  }
  return id;
}