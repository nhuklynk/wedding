import { wedding, type Person } from "@/wedding.config";

export default function Families() {
  return (
    <section id="families" className="mx-auto max-w-4xl px-6 py-24 text-center">
      <p className="eyebrow reveal">Hai gia đình</p>
      <h2 className="section-title reveal mt-3">Trân trọng báo tin</h2>

      <div className="mt-14 grid gap-10 sm:grid-cols-2">
        <Family side="Nhà trai" person={wedding.groom} />
        <Family side="Nhà gái" person={wedding.bride} />
      </div>

      {wedding.cover.src && (
        <figure className="reveal relative mx-auto mt-16 w-[min(70vw,300px)]">
          <div className="aspect-[3/4] overflow-hidden rounded-t-full border-[6px] border-white shadow-[0_25px_50px_-20px_rgba(59,47,42,0.5)]">
            {/* eslint-disable-next-line @next/next/no-img-element -- ảnh do người dùng tự thay */}
            <img
              src={wedding.cover.src}
              alt={`${wedding.groom.name} & ${wedding.bride.name}`}
              className="h-full w-full object-cover"
              style={{ objectPosition: wedding.cover.focus }}
            />
          </div>
          <div
            className="pointer-events-none absolute -inset-3 rounded-t-full border border-gold/60"
            aria-hidden
          />
        </figure>
      )}

      <p className="reveal mx-auto mt-16 max-w-xl font-serif text-xl italic leading-relaxed text-ink/80">
        “{wedding.quote}”
      </p>
    </section>
  );
}

function Family({ side, person }: { side: string; person: Person }) {
  return (
    <div className="card reveal rounded-2xl px-6 py-10">
      <p className="eyebrow">{side}</p>
      <p className="mt-4 font-serif text-lg">{person.father}</p>
      <p className="font-serif text-lg">{person.mother}</p>
      {person.address && (
        <p className="mt-1 text-sm text-ink/60">{person.address}</p>
      )}
      <div className="ornament my-6 text-sm">♥</div>
      <p className="text-xs uppercase tracking-[0.3em] text-gold">
        {person.role}
      </p>
      <p className="mt-2 font-script text-5xl text-accent">{person.name}</p>
      <p className="mt-1 font-serif text-lg">{person.fullName}</p>
    </div>
  );
}
