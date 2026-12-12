import { SparkleIcon } from "@/components/ui/icons";

export function AnnouncementBar() {
  return (
    <div className="relative z-40 border-b border-gold/15 bg-ink text-[9px] font-medium uppercase tracking-[0.14em] text-mist sm:text-[10px] sm:tracking-[0.16em]">
      <div className="shell flex h-8 items-center justify-between gap-3">
        <p className="flex items-center gap-2">
          <SparkleIcon className="size-3 text-gold" />
          LUNA·LUXE · Fine jewellery
        </p>
        <span className="text-[9px] text-mist/55 sm:text-[10px]">A considered expression of you</span>
      </div>
    </div>
  );
}
