import { CardSettings } from "@/components/Cards";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CardSettings id={id} />;
}
