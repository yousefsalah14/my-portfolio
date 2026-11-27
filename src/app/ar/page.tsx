import { PortfolioHome } from "@/components/portfolio-home";
import { portfolioMetadata } from "@/lib/seo";

export const metadata = portfolioMetadata("ar");

export default function ArabicHome() {
  return <PortfolioHome locale="ar" />;
}
