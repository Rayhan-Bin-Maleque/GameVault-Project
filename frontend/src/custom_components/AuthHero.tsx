import Image from "next/image";

export default function AuthHero() {
  return (
    <section className="hidden h-194 max-w-160 flex-1 flex-col justify-end rounded-3xl border border-line bg-linear-to-br from-hero-from to-hero-to p-12 lg:flex">
      <div className="relative mx-auto mb-10 flex aspect-square w-full max-w-95 items-center justify-center">
        <Image src="/auth-rings.svg" alt="" fill />
        <Image
          src="/logo.svg"
          alt=""
          width={270}
          height={197}
          className="relative h-auto w-[71%]"
        />
      </div>

      <p className="text-[13px] font-bold tracking-[3px] text-accent">
        YOUR GAME. YOUR WORLD.
      </p>
      <h2 className="mt-4 font-logo text-4xl leading-tight font-bold xl:text-5xl">
        Your next adventure starts here.
      </h2>
      <p className="mt-5 text-lg text-muted">
        Discover new worlds, build your library and play the games you love, all
        in one place.
      </p>
    </section>
  );
}
