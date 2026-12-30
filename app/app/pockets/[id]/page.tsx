import { PocketDetail } from "@/components/Money";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PocketDetail id={id} />;
}
