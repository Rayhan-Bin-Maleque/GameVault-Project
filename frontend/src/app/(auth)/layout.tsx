import AuthHeader from "@/custom_components/AuthHeader";
import AuthHero from "@/custom_components/AuthHero";

type AuthLayoutProps = {
  children: React.ReactNode;
};

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <>
      <AuthHeader />

      <main className="mx-auto flex w-full max-w-360 flex-1 items-center justify-center px-4 py-10 sm:px-14 lg:justify-between lg:gap-12 xl:gap-22">
        <AuthHero />
        {children}
      </main>

      <footer className="flex flex-wrap justify-between gap-2 px-4 pb-10 text-[13px] text-muted sm:px-14">
        <p>© 2026 <span className="font-logo text-lg">GameVault</span></p>
        <p>Privacy policy · Terms of service · Support</p>
      </footer>
    </>
  );
}
