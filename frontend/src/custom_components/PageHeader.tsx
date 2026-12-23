type PageHeaderProps = {
  title: string;
  subtitle: string;
  children?: React.ReactNode;
};

// children is the optional button on the right
export default function PageHeader({
  title,
  subtitle,
  children,
}: PageHeaderProps) {
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <div className="min-w-0">
        <h1 className="font-logo text-4xl leading-tight font-bold wrap-break-word">
          {title}
        </h1>
        <p className="mt-2 text-muted">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}
