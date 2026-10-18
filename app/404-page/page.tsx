import type { Metadata } from "next";
import NotFoundContent from "@/components/kit/NotFoundContent";
export const metadata: Metadata = { title: "404 Page" };

export default function Page() {
  return <NotFoundContent />;
}
