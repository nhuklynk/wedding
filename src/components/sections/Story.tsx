import { wedding } from "@/wedding.config";

export default function Story() {
  return (
    <section className="mx-auto max-w-3xl px-6 py-24">
      <div className="text-center">
        <p className="eyebrow reveal">Love story</p>
        <h2 className="section-title reveal mt-3">Chuyện chúng mình</h2>
      </div>

      <ol className="relative mt-14 space-y-12 before:absolute before:left-4 before:top-0 before:h-full before:w-px before:bg-gold/50 sm:before:left-1/2">
        {wedding.story.map((s, i) => (
          <li
            key={s.title}
            className={`reveal relative pl-12 sm:w-1/2 sm:pl-0 ${
              i % 2 ? "sm:ml-auto sm:pl-10" : "sm:pr-10 sm:text-right"
            }`}
          >
            <span
              className={`absolute left-4 top-1.5 h-3 w-3 -translate-x-1/2 rotate-45 bg-accent ring-4 ring-paper ${
                i % 2 ? "sm:left-0" : "sm:left-full"
              }`}
            />
            <p className="text-xs tracking-[0.3em] text-gold">{s.date}</p>
            <h3 className="mt-1 font-serif text-2xl font-medium text-accent">{s.title}</h3>
            {s.text && <p className="mt-2 leading-relaxed text-ink/80">{s.text}</p>}
          </li>
        ))}
      </ol>
    </section>
  );
}
