import { Converter } from "@/components/converter/converter";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-8 pb-16 sm:px-6 sm:pt-12">
      <Converter />
    </main>
  );
}
