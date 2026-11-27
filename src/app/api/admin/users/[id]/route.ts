import type { NextRequest } from "next/server";
import { z } from "zod";
import { userHttp } from "@/features/userManagement/userHttp";
import { userDetail, updateUser } from "@/features/userManagement/userService";
import { updateUserBody } from "@/features/userManagement/userValidation";
type Context = { params: Promise<{ id: string }> };
export async function GET(req: NextRequest, { params }: Context) { return userHttp(req, async user => userDetail(user, z.uuid().parse((await params).id))); }
export async function PATCH(req: NextRequest, { params }: Context) { return userHttp(req, async user => updateUser(user, z.uuid().parse((await params).id), updateUserBody.parse(await req.json()))); }
