import type { Metadata } from "next";
import { SOLUTIONS_HTML } from "./body";

export const metadata: Metadata = {
  title: "Solutions",
  description: "How Saleshaus helps real estate builders capture leads, book site visits, collect payments and hand over homes, team by team.",
  alternates: { canonical: "/solutions" },
};

export default function Solutions() {
  return <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: SOLUTIONS_HTML }} />;
}
