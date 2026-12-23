import { FaqAccordion } from "@/components/site/FaqAccordion";
import { ABOUT_FAQS } from "./about-faqs";

export function AboutFaq() {
  return <FaqAccordion id="about-faq" title="Questions" schema={false} items={ABOUT_FAQS.map(faq => ({ q: faq.question, a: faq.answer }))} />;
}
