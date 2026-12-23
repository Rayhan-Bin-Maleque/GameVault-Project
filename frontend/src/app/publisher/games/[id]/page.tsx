"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import GameForm from "@/custom_components/GameForm";
import Messages from "@/custom_components/Messages";
import PageHeader from "@/custom_components/PageHeader";
import { api, getErrorMessage } from "@/lib/api";
import type { PublisherGame } from "@/lib/types";

export default function EditGamePage() {
  const { id } = useParams<{ id: string }>();
  const [game, setGame] = useState<PublisherGame>();
  const [errorMsg, setErrorMsg] = useState<string>("");

  useEffect(() => {
    async function loadGame() {
      try {
        const response = await api.get(`/games/findById/${id}`);
        setGame(response.data.game);
      } catch (error) {
        setErrorMsg(getErrorMessage(error));
      }
    }

    loadGame();
  }, [id]);

  return (
    <>
      <PageHeader
        title="Edit game"
        subtitle="Update listing information for the GameVault marketplace."
      />
      {game ? (
        <GameForm game={game} />
      ) : errorMsg ? (
        <Messages errorMsg={errorMsg} />
      ) : (
        <p>Loading...</p>
      )}
    </>
  );
}
