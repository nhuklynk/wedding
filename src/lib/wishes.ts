import { wedding } from "@/wedding.config";

export type Wish = { name: string; message: string; time: string };

const LOCAL_KEY = "wishes";
export const WISHES_EVENT = "wishes:updated";

/** Lời chúc khách này đã gửi (lưu trên máy để hiện ngay, không cần chờ Google Sheets) */
export function localWishes(): Wish[] {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_KEY) ?? "[]");
  } catch {
    return [];
  }
}

function saveLocal(w: Wish) {
  localStorage.setItem(LOCAL_KEY, JSON.stringify([w, ...localWishes()].slice(0, 20)));
}

/** Gửi một bản ghi (RSVP hoặc lời chúc) tới Google Apps Script */
export async function postToSheet(data: Record<string, string>) {
  if (!wedding.rsvp.endpoint) return;
  // Apps Script không trả CORS header cho POST → gửi kiểu no-cors
  await fetch(wedding.rsvp.endpoint, {
    method: "POST",
    mode: "no-cors",
    body: new URLSearchParams(data),
  });
}

/** Gửi lời chúc: lưu tại máy + gửi lên Sheets, rồi báo cho sổ lời chúc cập nhật */
export async function sendWish(name: string, message: string, extra: Record<string, string> = {}) {
  const wish: Wish = { name: name.trim(), message: message.trim(), time: new Date().toISOString() };
  if (wish.message) saveLocal(wish);
  await postToSheet({ ...extra, name: wish.name, message: wish.message, submittedAt: wish.time });
  window.dispatchEvent(new Event(WISHES_EVENT));
}

/** Đọc danh sách lời chúc từ Google Sheets (doGet của Apps Script) */
export async function fetchWishes(): Promise<Wish[]> {
  if (!wedding.rsvp.endpoint) return [];
  const res = await fetch(wedding.rsvp.endpoint, { cache: "no-store" });
  const data = await res.json();
  return Array.isArray(data)
    ? data
        .filter((w) => w && w.message)
        .map((w) => ({ name: String(w.name ?? ""), message: String(w.message), time: String(w.time ?? "") }))
    : [];
}

/** Gộp lời chúc từ Sheets và tại máy, bỏ trùng, mới nhất lên đầu */
export function mergeWishes(remote: Wish[], local: Wish[]) {
  const key = (w: Wish) => `${w.name}|${w.message}`;
  const seen = new Set<string>();
  return [...local, ...remote]
    .filter((w) => (seen.has(key(w)) ? false : (seen.add(key(w)), true)))
    .sort((a, b) => (b.time || "").localeCompare(a.time || ""));
}
