import { PortfolioHome } from "@/components/portfolio-home";
import { portfolioMetadata } from "@/lib/seo";

export const metadata = portfolioMetadata("en");

export default function EnglishHome() {
  return <PortfolioHome locale="en" />;
}
