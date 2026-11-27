import { CaseStudy, caseStudyMetadata, type CaseStudyParams } from "@/components/case-study";

export { generateStaticParams } from "@/components/case-study";
export const dynamicParams = false;

export async function generateMetadata({ params }: CaseStudyParams) {
  return caseStudyMetadata("ar", (await params).slug);
}

export default async function ArabicCaseStudy({ params }: CaseStudyParams) {
  return <CaseStudy locale="ar" slug={(await params).slug} />;
}
