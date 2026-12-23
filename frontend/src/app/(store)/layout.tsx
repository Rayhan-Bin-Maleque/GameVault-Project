import Workspace from "@/custom_components/Workspace";

type StoreLayoutProps = {
  children: React.ReactNode;
};

export default function StoreLayout({ children }: StoreLayoutProps) {
  return <Workspace role="CUSTOMER">{children}</Workspace>;
}
