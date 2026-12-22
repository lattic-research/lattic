import type { Metadata } from "next";
import { Container } from "@/components/primitives";
import { Admin } from "@/components/admin";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default function AdminPage() {
  return (
    <Container className="max-w-[1400px]">
      <Admin />
    </Container>
  );
}
