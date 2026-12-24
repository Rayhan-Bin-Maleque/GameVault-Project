import Workspace from "@/custom_components/Workspace";

type AdminLayoutProps = {
  children: React.ReactNode;
};

export default function AdminLayout({ children }: AdminLayoutProps) {
  return <Workspace role="ADMIN">{children}</Workspace>;
}
