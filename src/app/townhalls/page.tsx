import type { Metadata } from "next";
import TownhallDemo from "@/components/townhall-demo";

export const metadata: Metadata = {
  title: "Townhalls — Bandar Kuching | Digital Constituency",
  description: "A private, synthetic townhall discussion demo for P195 Bandar Kuching.",
};

export default function TownhallsPage() {
  return <TownhallDemo />;
}
