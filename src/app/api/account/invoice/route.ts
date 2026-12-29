import { handleInvoice } from "@/lib/account/handler";

export const dynamic = "force-dynamic";
export async function GET(request: Request) { return handleInvoice(request); }
