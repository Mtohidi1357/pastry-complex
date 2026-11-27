import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { AuthenticationError } from "@/errors/AuthenticationError";
import { PermissionDeniedError } from "@/errors/PermissionDeniedError";
import type { CurrentUser, JwtPayload } from "./authTypes";
import { verifyToken } from "./jwt";
export async function authenticateToken(token: string, allowPasswordChange = false): Promise<CurrentUser> {
    let payload: JwtPayload;
    try { payload = verifyToken(token); } catch { throw new AuthenticationError("Your login expired. Sign in again."); }
    if (!payload || typeof payload.userId !== "string" || !Number.isSafeInteger(payload.authVersion) || (payload.authVersion ?? 0) < 1) throw new AuthenticationError("Please sign in again after the account-management update.");
    const user = await prisma.user.findUnique({ where: { id: payload.userId }, include: { role: true, branch: true } });
    if (!user?.isActive || !user.branch.isActive || user.authVersion !== payload.authVersion || user.username !== payload.username || user.role.code !== payload.roleCode || user.branchId !== payload.branchId) throw new AuthenticationError("Your account or permissions changed. Sign in again.");
    if (user.mustChangePassword && !allowPasswordChange) throw new PermissionDeniedError("Change your temporary password at /change-password before using the application.");
    return { id: user.id, username: user.username, roleCode: payload.roleCode, branchId: user.branchId, authVersion: user.authVersion };
}
export async function authenticate(request: NextRequest, options?: { allowPasswordChange?: boolean }): Promise<CurrentUser> {
    const authorization = request.headers.get("authorization");
    if (!authorization?.startsWith("Bearer ") || !authorization.slice(7).trim()) throw new AuthenticationError("Sign in to continue. A Bearer authorization header is required.");
    const user = await authenticateToken(authorization.slice(7).trim(), options?.allowPasswordChange ?? false);
    if (user.roleCode === "SP") {
        const path = request.nextUrl?.pathname ?? (request.url ? new URL(request.url).pathname : "");
        if (path !== "/api/sales" && !path.startsWith("/api/sales/") && path !== "/api/auth/change-password") throw new PermissionDeniedError("Sales people can access sales and their own password settings only.");
    }
    return user;
}
