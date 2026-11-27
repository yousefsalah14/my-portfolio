import { CaseStudy, caseStudyMetadata, type CaseStudyParams } from "@/components/case-study";

export { generateStaticParams } from "@/components/case-study";
export const dynamicParams = false;

export async function generateMetadata({ params }: CaseStudyParams) {
  return caseStudyMetadata("en", (await params).slug);
}

export default async function EnglishCaseStudy({ params }: CaseStudyParams) {
  return <CaseStudy locale="en" slug={(await params).slug} />;
}
