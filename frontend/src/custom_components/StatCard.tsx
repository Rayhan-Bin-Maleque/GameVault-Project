type StatCardProps = {
  label: string;
  value: number;
  note: string;
};

export default function StatCard({ label, value, note }: StatCardProps) {
  return (
    <div className="card p-5 transition duration-300 hover:-translate-y-1 hover:border-accent">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-[32px] font-bold">{value}</p>
      <p className="mt-1 text-sm text-cyan">{note}</p>
    </div>
  );
}
