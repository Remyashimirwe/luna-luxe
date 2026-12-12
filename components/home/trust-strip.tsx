import { GemIcon, HeartIcon, SparkleIcon, StarIcon } from "@/components/ui/icons";

const items = [
  { icon: GemIcon, title: "Form", copy: "A considered point of view" },
  { icon: SparkleIcon, title: "Detail", copy: "An eye for the little things" },
  { icon: HeartIcon, title: "Feeling", copy: "Made to feel personal" },
  { icon: StarIcon, title: "Expression", copy: "Jewellery on your terms" },
];

export function TrustStrip() {
  return (
    <section aria-label="Shopping benefits" className="shell mt-4">
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-hairline bg-hairline lg:grid-cols-4">
        {items.map(({ icon: Icon, title, copy }) => (
          <div key={title} className="flex items-center gap-3 bg-card/70 px-4 py-3.5 sm:px-5">
            <span className="grid size-9 shrink-0 place-items-center rounded-full border border-gold/25 bg-gold/5 text-gold">
              <Icon className="size-4" />
            </span>
            <div>
              <p className="text-xs font-semibold text-cream">{title}</p>
              <p className="text-[11px] text-mist/75">{copy}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
