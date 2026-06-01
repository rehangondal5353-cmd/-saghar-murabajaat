import Badge, { statusTone } from "@/components/ui/Badge";

export default function StatusBadge({ status }: { status: string }) {
  return (
    <Badge tone={statusTone(status)} className="capitalize">
      {status}
    </Badge>
  );
}
