import { prisma } from "@/lib/prisma";
import type { CurrentUser } from "./authTypes";
import { verifyPassword, hashPassword } from "./password";
import { AuthenticationError } from "@/errors/AuthenticationError";
import { AppError } from "@/errors/AppError";
import { ApiErrorCode } from "@/types/api";
export async function changePassword(actor: CurrentUser, currentPassword: string, newPassword: string) {
    const before = await prisma.user.findUnique({ where: { id: actor.id } });
    if (!before || !await verifyPassword(currentPassword, before.passwordHash)) throw new AuthenticationError("Current password is incorrect.");
    if (await verifyPassword(newPassword, before.passwordHash)) throw new AppError(ApiErrorCode.VALIDATION_ERROR, "Choose a password different from the current one.", 400);
    const passwordHash = await hashPassword(newPassword);
    return prisma.$transaction(async tx => {
        await tx.$queryRaw`SELECT id FROM users WHERE id = ${actor.id} FOR UPDATE`;
        const user = await tx.user.findUnique({ where: { id: actor.id }, include: { role: true, branch: true } });
        if (!user?.isActive || !user.branch.isActive || user.authVersion !== actor.authVersion || user.passwordHash !== before.passwordHash || user.role.code !== actor.roleCode || user.branchId !== actor.branchId) throw new AuthenticationError("Your account changed. Sign in again before changing the password.");
        const updated = await tx.user.update({ where: { id: actor.id }, data: { passwordHash, mustChangePassword: false, authVersion: { increment: 1 }, managementVersion: { increment: 1 } } });
        await tx.stockDocumentLease.deleteMany({ where: { ownerId: actor.id } });
        await tx.requestEditLease.deleteMany({ where: { ownerId: actor.id } });
        await tx.userAdminEvent.create({ data: { targetId: actor.id, actorId: actor.id, action: "PASSWORD_CHANGED", version: updated.managementVersion, reason: "Account owner changed their password.", payload: { sessionsRevoked: true, mustChangePassword: false } } });
        return { signInRequired: true };
    }, { isolationLevel: "ReadCommitted", timeout: 15000 });
}
