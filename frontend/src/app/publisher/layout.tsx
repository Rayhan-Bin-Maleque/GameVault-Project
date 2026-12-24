import Workspace from "@/custom_components/Workspace";

type PublisherLayoutProps = {
  children: React.ReactNode;
};

export default function PublisherLayout({ children }: PublisherLayoutProps) {
  return <Workspace role="PUBLISHER">{children}</Workspace>;
}
