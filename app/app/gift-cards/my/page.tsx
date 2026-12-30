import { MyGiftCards } from "@/components/GiftEsim";
export default async function Page({ searchParams }: { searchParams: Promise<{ reveal?: string }> }) {
  const { reveal } = await searchParams;
  return <MyGiftCards revealId={reveal} />;
}
