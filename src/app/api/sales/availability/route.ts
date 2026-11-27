import type { NextRequest } from "next/server";
import { z } from "zod";
import { salesHttp } from "@/features/sales/salesHttp";
import { salesAvailability } from "@/features/sales/salesService";
const query = z.object({ reportId: z.uuid().optional(), branchId: z.uuid().optional() }).strict();
export async function GET(req: NextRequest) { return salesHttp(req, user => { const q = query.parse(Object.fromEntries(req.nextUrl.searchParams)); return salesAvailability(user, q.reportId, q.branchId); }); }
