import { SplitDetail } from "@/components/Money";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <SplitDetail id={id} />;
}
