import { wedding } from "@/wedding.config";
import { formatDateDots } from "@/lib/date";

export default function Footer() {
  return (
    <footer className="px-6 pb-40 pt-16 sm:pb-28 text-center">
      <div className="ornament reveal text-lg">♥</div>
      <p className="reveal mt-6 font-script text-6xl text-accent">Thank you!</p>
      <p className="reveal mx-auto mt-4 max-w-md font-serif text-lg italic text-ink/75">
        Cảm ơn bạn đã dành thời gian cho chúng mình. Rất mong được đón tiếp bạn trong ngày vui!
      </p>
      <p className="reveal mt-10 text-xs tracking-[0.3em] text-gold">
        {wedding.groom.name.toUpperCase()} &amp; {wedding.bride.name.toUpperCase()} ·{" "}
        {formatDateDots(wedding.date).replaceAll(" ", "")}
      </p>
    </footer>
  );
}
