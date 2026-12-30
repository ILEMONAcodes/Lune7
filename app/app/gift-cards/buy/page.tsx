import { GiftBuy } from "@/components/GiftEsim";
export default async function Page({ searchParams }: { searchParams: Promise<{ brand?: string }> }) {
  const { brand } = await searchParams;
  return <GiftBuy initialBrand={brand} />;
}
