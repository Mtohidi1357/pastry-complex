import type { NextRequest } from "next/server";
import { userHttp } from "@/features/userManagement/userHttp";
import { createUser, userList } from "@/features/userManagement/userService";
import { createUserBody, userQuery } from "@/features/userManagement/userValidation";
export async function GET(req: NextRequest) { return userHttp(req, user => userList(user, userQuery.parse(Object.fromEntries(req.nextUrl.searchParams)))); }
export async function POST(req: NextRequest) { return userHttp(req, async user => createUser(user, createUserBody.parse(await req.json())), 201); }
