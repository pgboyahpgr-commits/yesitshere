import type { Metadata } from "next";
import { ProofRoom } from "@/components/proof/ProofRoom";

export const metadata: Metadata = {
  title: "Proof room · two agents, one human call",
  description:
    "Two agents compare recorded statements and private ownership answers, then explain who the evidence supports — and what is still unverified.",
  robots: { index: false },
};

export default async function ProofPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProofRoom postId={id} />;
}
