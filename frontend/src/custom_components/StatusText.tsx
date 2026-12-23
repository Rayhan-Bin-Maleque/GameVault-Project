import { formatWord } from "@/lib/format";

type StatusTextProps = {
  status: string;
};

const green = ["active", "published", "confirmed", "completed", "resolved"];
const grey = ["cancelled", "closed", "hidden", "inactive"];

export default function StatusText({ status }: StatusTextProps) {
  const name = status.toLowerCase();

  return (
    <span
      className={
        green.includes(name)
          ? "text-success"
          : grey.includes(name)
            ? "text-muted"
            : "text-warning"
      }
    >
      {formatWord(status)}
    </span>
  );
}
