import type { Announcement } from '../types.js';

type AnnouncementListener = (announcement: Announcement) => void;

const listeners = new Set<AnnouncementListener>();

export function onAnnouncement(listener: AnnouncementListener): void {
  listeners.add(listener);
}

export function notifyListeners(announcement: Announcement): void {
  listeners.forEach((listener) => listener(announcement));
}
