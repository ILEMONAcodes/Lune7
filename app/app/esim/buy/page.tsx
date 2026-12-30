import { EsimBuy } from "@/components/GiftEsim";
export default async function Page({ searchParams }: { searchParams: Promise<{ country?: string }> }) {
  const { country } = await searchParams;
  return <EsimBuy initialCountry={country} />;
}
