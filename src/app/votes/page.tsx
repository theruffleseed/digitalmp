import type { Metadata } from "next";
import VoteDemo from "@/components/vote-demo";

export const metadata: Metadata = {
  title: "People’s Vote — Bandar Kuching | Digital Constituency",
  description: "A private, synthetic and non-binding decision demo for P195 Bandar Kuching.",
};

export default function VotesPage() {
  return <VoteDemo />;
}
