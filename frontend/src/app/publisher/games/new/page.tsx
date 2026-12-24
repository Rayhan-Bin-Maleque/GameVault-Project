import GameForm from "@/custom_components/GameForm";
import PageHeader from "@/custom_components/PageHeader";

export default function PublishGamePage() {
  return (
    <>
      <PageHeader
        title="Publish a game"
        subtitle="Enter listing information for the GameVault marketplace."
      />
      <GameForm />
    </>
  );
}
