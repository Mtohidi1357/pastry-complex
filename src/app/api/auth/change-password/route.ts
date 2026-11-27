import type { NextRequest } from "next/server";
import { changePassword } from "@/features/auth/changePassword";
import { changePasswordBody } from "@/features/userManagement/userValidation";
import { userHttp } from "@/features/userManagement/userHttp";
export async function POST(req: NextRequest) { return userHttp(req, async user => { const body = changePasswordBody.parse(await req.json()); return changePassword(user, body.currentPassword, body.newPassword); }, 200, true); }
