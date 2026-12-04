import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <p className="text-xs tracking-[0.35em] text-red">ERROR 404</p>
      <h1 className="mt-2 font-display text-7xl tracking-wide sm:text-9xl">OFF THE ROAD</h1>
      <p className="mt-4 max-w-md text-sm text-silver">
        The page you are looking for has moved or no longer exists. The car you want may still be in our showroom.
      </p>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Link href="/inventory" className="bg-red px-8 py-3 text-sm font-semibold tracking-widest text-white hover:bg-red/85">
          BROWSE INVENTORY
        </Link>
        <Link href="/" className="border border-silver/60 px-8 py-3 text-sm font-semibold tracking-widest hover:border-porcelain">
          GO HOME
        </Link>
      </div>
    </main>
  );
}
