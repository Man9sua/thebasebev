import { languageRoute } from "@/components/lang/language-route";

const route = languageRoute("id");

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
