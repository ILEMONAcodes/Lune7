import { EsimDetail } from "@/components/GiftEsim";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EsimDetail id={id} />;
}
