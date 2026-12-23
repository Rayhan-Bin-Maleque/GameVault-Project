import Workspace from "@/custom_components/Workspace";

type AgentLayoutProps = {
  children: React.ReactNode;
};

export default function AgentLayout({ children }: AgentLayoutProps) {
  return <Workspace role="SUPPORT">{children}</Workspace>;
}
