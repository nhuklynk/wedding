const pad = (n: number) => String(n).padStart(2, "0");

/** "2027-05-15T11:00" → Date theo giờ địa phương */
export function parseLocal(iso: string) {
  const [d, t = "00:00"] = iso.split("T");
  const [y, m, day] = d.split("-").map(Number);
  const [hh, mm] = t.split(":").map(Number);
  return new Date(y, m - 1, day, hh, mm);
}

export function formatDateDots(iso: string) {
  const d = parseLocal(iso);
  return `${pad(d.getDate())} . ${pad(d.getMonth() + 1)} . ${d.getFullYear()}`;
}

const WEEKDAYS = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];

export function weekday(iso: string) {
  return WEEKDAYS[parseLocal(iso).getDay()];
}

export function formatTime(iso: string) {
  const d = parseLocal(iso);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function formatDateLong(iso: string) {
  const d = parseLocal(iso);
  return `${weekday(iso)}, ngày ${pad(d.getDate())} tháng ${pad(d.getMonth() + 1)} năm ${d.getFullYear()}`;
}

/** Link "Thêm vào Google Calendar" (giờ Việt Nam) */
export function googleCalendarUrl(opts: {
  title: string;
  start: string;
  durationMinutes: number;
  location: string;
  details?: string;
}) {
  const s = parseLocal(opts.start);
  const e = new Date(s.getTime() + opts.durationMinutes * 60_000);
  const f = (d: Date) =>
    `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: opts.title,
    dates: `${f(s)}/${f(e)}`,
    ctz: "Asia/Ho_Chi_Minh",
    location: opts.location,
    details: opts.details ?? "",
  });
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}
