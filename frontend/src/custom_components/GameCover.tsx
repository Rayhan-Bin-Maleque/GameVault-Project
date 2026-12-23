"use client";

import Image from "next/image";
import { useState } from "react";

type GameCoverProps = {
  title: string;
  imageUrl: string | null;
  className: string;
};

const colors = [
  "bg-[#1f5553]",
  "bg-[#2c3a4b]",
  "bg-[#2f7370]",
  "bg-[#465362]",
  "bg-[#17393f]",
  "bg-[#3a5a6b]",
];

// Shows the cover picture. Without a working picture it shows the title on a colour.
export default function GameCover({
  title,
  imageUrl,
  className,
}: GameCoverProps) {
  const [brokenUrl, setBrokenUrl] = useState<string>("");
  const color = colors[title.length % colors.length];

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden rounded-xl text-white ${color} ${className}`}
    >
      {imageUrl && imageUrl !== brokenUrl ? (
        <Image
          src={imageUrl}
          alt=""
          fill
          unoptimized
          className="object-cover"
          onError={() => setBrokenUrl(imageUrl)}
        />
      ) : (
        <span className="line-clamp-3 px-3 text-center font-bold wrap-break-word uppercase">
          {title}
        </span>
      )}
    </div>
  );
}
