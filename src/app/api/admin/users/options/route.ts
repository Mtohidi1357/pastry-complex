import type { NextRequest } from "next/server";
import { userHttp } from "@/features/userManagement/userHttp";
import { userOptions } from "@/features/userManagement/userService";
export async function GET(req: NextRequest) { return userHttp(req, userOptions); }
