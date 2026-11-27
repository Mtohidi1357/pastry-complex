import type { NextRequest } from "next/server";
import { z } from "zod";
import { userHttp } from "@/features/userManagement/userHttp";
import { userAction } from "@/features/userManagement/userService";
import { userActionBody, resetPasswordBody } from "@/features/userManagement/userValidation";
type Context = { params: Promise<{ id: string; action: string }> };
export async function POST(req: NextRequest, { params }: Context) { return userHttp(req, async user => { const p = await params, id = z.uuid().parse(p.id), action = z.enum(["activate", "deactivate", "revoke-sessions", "reset-password"]).parse(p.action); return userAction(user, id, action, (action === "reset-password" ? resetPasswordBody : userActionBody).parse(await req.json())); }); }
