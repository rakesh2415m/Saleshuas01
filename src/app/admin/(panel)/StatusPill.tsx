import { STATUSES } from "@/lib/options";

export default function StatusPill({ s }: { s: string }) {
  const st = STATUSES.find((x) => x.id === s);
  return <span className={`st ${st?.tone ?? "gray"}`}>{st?.label ?? s}</span>;
}
