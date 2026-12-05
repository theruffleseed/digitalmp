import type { Metadata } from "next";
import AgendaDemo from "@/components/agenda-demo";

export const metadata: Metadata = {
  title: "People’s Agenda — Bandar Kuching",
  description: "A private, synthetic issue participation demo for P195 Bandar Kuching.",
};

export default function AgendaPage() {
  return <AgendaDemo />;
}