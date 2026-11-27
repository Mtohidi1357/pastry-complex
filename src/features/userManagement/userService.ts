import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import type { CurrentUser } from "../auth/authTypes";
import { hashPassword } from "../auth/password";
import { AuthenticationError } from "@/errors/AuthenticationError";
import { PermissionDeniedError } from "@/errors/PermissionDeniedError";
import { AppError } from "@/errors/AppError";
import { ApiErrorCode } from "@/types/api";
import { WorkflowDelegations } from "../workflow/wrokFlowDefinition";
import type { CreateUser, UpdateUser, UserAction, UserQuery } from "./userValidation";
type Tx = Prisma.TransactionClient;
export const safeUser = { id: true, trackingNumber: true, username: true, firstName: true, lastName: true, isActive: true, branchId: true, roleId: true, managementVersion: true, mustChangePassword: true, createdAt: true, updatedAt: true, branch: { select: { id: true, code: true, name: true, displayName: true, type: true, isActive: true } }, role: { select: { id: true, code: true, displayName: true } } } satisfies Prisma.UserSelect;
type Item = Prisma.UserGetPayload<{ select: typeof safeUser }>;
function invalid(message: string, status = 400): never { throw new AppError(ApiErrorCode.VALIDATION_ERROR, message, status); }
function missing(): never { throw new AppError(ApiErrorCode.NOT_FOUND, "User not found.", 404); }
export function routedUsername(username: string) {
    return Object.values(WorkflowDelegations).some(group => !!group && Object.values(group.targetUsers).some(users => users?.some(user => user.userName.toLowerCase() === username.toLowerCase())));
}
export async function requireAdmin(tx: Tx, actor: CurrentUser) {
    if (actor.roleCode !== "ADMIN") throw new PermissionDeniedError("Only administrators manage users.");
    const user = await tx.user.findUnique({ where: { id: actor.id }, include: { role: true, branch: true } });
    if (!user?.isActive || user.mustChangePassword || !user.branch.isActive || user.role.code !== "ADMIN" || user.branchId !== actor.branchId || user.authVersion !== actor.authVersion) throw new AuthenticationError("Your account changed. Sign in again.");
}
async function accountRole(tx: Tx, branchId: string, roleId: string, allowInactiveBranch = false) {
    const branch = await tx.branch.findUnique({ where: { id: branchId } }), role = await tx.role.findUnique({ where: { id: roleId } });
    if (!branch || !role || !["INV", "BM", "WM", "ADMIN", "SP"].includes(role.code)) invalid("Choose an existing branch and supported role.");
    if (!branch.isActive && !allowInactiveBranch) invalid("Choose an active branch.");
    if (role.code === "BM" && branch.type !== "SALES" || role.code === "WM" && branch.type !== "BAKERY") invalid("Branch managers require a sales branch; workshop managers require a workshop.");
    if (role.code === "SP" && branch.type !== "SALES") invalid("Sales people require a sales branch.");
    return { branch, role };
}
async function pending(tx: Tx, item: Item) {
    const id = item.id, branchId = item.branchId, reviewer = ["BM", "WM"].includes(item.role.code);
    const [requests, receipts, counts, waste, production, deliveries, returns, sales] = await Promise.all([
        tx.dailyRequest.count({ where: { assignedToId: id, deletedAt: null, status: { notIn: ["CLOSED", "CANCELLED"] } } }),
        tx.stockReceipt.count({ where: { createdById: id, status: "DRAFT" } }),
        tx.stockCount.count({ where: { status: { in: ["DRAFT", "SUBMITTED"] }, OR: [{ createdById: id }, ...(reviewer ? [{ branchId }] : [])] } }),
        tx.wasteCase.count({ where: { status: { in: ["DRAFT", "SUBMITTED"] }, OR: [{ createdById: id }, ...(reviewer ? [{ branchId }] : [])] } }),
        tx.workshopReceipt.count({ where: { createdById: id, status: "DRAFT" } }),
        tx.workshopDelivery.count({ where: { status: { in: ["DRAFT", "DISPATCHED"] }, OR: [{ createdById: id }, ...(reviewer ? [{ sourceBranchId: branchId }] : item.role.code === "INV" ? [{ destinationBranchId: branchId }] : [])] } }),
        tx.stockReturn.count({ where: { status: { in: ["DRAFT", "SUBMITTED", "DISPATCHED"] }, OR: [{ createdById: id }, ...(reviewer ? [{ sourceBranchId: branchId }] : item.role.code === "INV" ? [{ destinationBranchId: branchId }] : [])] } }),
        tx.salesReport.count({ where: { status: { in: ["DRAFT", "SUBMITTED"] }, OR: [{ assignedToId: id }, { assignedToId: null, createdById: id }, ...(reviewer ? [{ branchId }] : [])] } }),
    ]);
    const [now] = await tx.$queryRaw<{ now: Date }[]>`SELECT CURRENT_TIMESTAMP(3) AS now`;
    const editors = await tx.stockDocumentLease.count({ where: { ownerId: id, expiresAt: { gt: now.now } } }) + await tx.requestEditLease.count({ where: { ownerId: id, expiresAt: { gt: now.now } } });
    return { requests, receipts, counts, waste, production, deliveries, returns, sales, editors };
}
async function detail(tx: Tx, id: string) {
    const item = await tx.user.findUnique({ where: { id }, select: safeUser }); if (!item) missing();
    const [work, events] = await Promise.all([pending(tx, item), tx.userAdminEvent.findMany({ where: { targetId: id }, orderBy: [{ createdAt: "desc" }, { id: "asc" }], take: 100, select: { id: true, action: true, version: true, reason: true, payload: true, createdAt: true, actor: { select: { username: true, trackingNumber: true } } } })]);
    return { ...item, routed: routedUsername(item.username), work, events };
}
async function audit(tx: Tx, id: string, actor: CurrentUser, action: string, version: number, reason: string, payload: Prisma.InputJsonValue) {
    await tx.userAdminEvent.create({ data: { targetId: id, actorId: actor.id, action, version, reason, payload } });
}
async function clearLeases(tx: Tx, id: string) {
    await tx.stockDocumentLease.deleteMany({ where: { ownerId: id } }); await tx.requestEditLease.deleteMany({ where: { ownerId: id } });
}
async function guardChange(tx: Tx, item: Item, actor: CurrentUser) {
    if (item.id === actor.id) invalid("Use another administrator to change your own role, branch or active status.", 409);
    if (item.role.code === "ADMIN" && item.isActive) {
        const others = await tx.user.count({ where: { id: { not: item.id }, isActive: true, mustChangePassword: false, role: { is: { code: "ADMIN" } }, branch: { is: { isActive: true } } } });
        if (!others) invalid("The last usable administrator cannot be disabled or demoted.", 409);
    }
    if (routedUsername(item.username)) invalid("This account is a fixed daily-request routing recipient. Update the workflow routing before changing its branch, role or active status. Profile names and password resets remain available.", 409);
    const work = await pending(tx, item);
    if (Object.values(work).some(value => value > 0)) invalid(`Finish or reassign this user's work before changing access: ${Object.entries(work).filter(([, count]) => count > 0).map(([name, count]) => `${name} ${count}`).join(", ")}. Close active editors and refresh.`, 409);
}
async function mutation<T>(actor: CurrentUser, id: string | null, fn: (tx: Tx, item: Item | null) => Promise<T>, nextBranchId?: string) {
    if (actor.roleCode !== "ADMIN") throw new PermissionDeniedError("Only administrators manage users.");
    return prisma.$transaction(async tx => {
        // All admin account changes serialize here, including changes to different admins.
        await tx.$queryRaw`SELECT id FROM roles WHERE code = 'ADMIN' FOR UPDATE`;
        await requireAdmin(tx, actor);
        const before = id ? await tx.user.findUnique({ where: { id }, select: safeUser }) : null;
        if (id && !before) missing();
        const branches = [...new Set([before?.branchId, nextBranchId].filter((value): value is string => !!value))].sort();
        for (const branchId of branches) await tx.$queryRaw`SELECT id FROM branches WHERE id = ${branchId} FOR UPDATE`;
        if (id) await tx.$queryRaw`SELECT id FROM users WHERE id = ${id} FOR UPDATE`;
        const item = id ? await tx.user.findUnique({ where: { id }, select: safeUser }) : null;
        return fn(tx, item);
    }, { timeout: 15000, isolationLevel: "ReadCommitted" });
}
export async function createUser(actor: CurrentUser, input: CreateUser) {
    if (actor.roleCode !== "ADMIN") throw new PermissionDeniedError("Only administrators create users.");
    const passwordHash = await hashPassword(input.temporaryPassword);
    return mutation(actor, null, async tx => {
        await accountRole(tx, input.branchId, input.roleId);
        if (await tx.user.findUnique({ where: { username: input.username } })) invalid("Username already exists. Usernames cannot be reused or renamed.", 409);
        const item = await tx.user.create({ data: { username: input.username, firstName: input.firstName, lastName: input.lastName, branchId: input.branchId, roleId: input.roleId, passwordHash, mustChangePassword: true }, select: safeUser });
        await audit(tx, item.id, actor, "CREATED", item.managementVersion, input.reason, { username: item.username, branchId: item.branchId, roleId: item.roleId, mustChangePassword: true });
        return detail(tx, item.id);
    }, input.branchId);
}
export async function updateUser(actor: CurrentUser, id: string, input: UpdateUser) {
    return mutation(actor, id, async (tx, item) => {
        if (!item) missing(); if (item.managementVersion !== input.version) invalid("This account changed in another page. Close and reopen it; nothing was saved.", 409);
        const accessChanged = input.branchId !== item.branchId || input.roleId !== item.roleId;
        await accountRole(tx, input.branchId, input.roleId, !accessChanged);
        if (accessChanged) await guardChange(tx, item, actor);
        const updated = await tx.user.update({ where: { id }, data: { firstName: input.firstName, lastName: input.lastName, branchId: input.branchId, roleId: input.roleId, managementVersion: { increment: 1 }, ...(accessChanged ? { authVersion: { increment: 1 } } : {}) }, select: safeUser });
        if (accessChanged) await clearLeases(tx, id);
        await audit(tx, id, actor, "PROFILE_UPDATED", updated.managementVersion, input.reason, { before: { firstName: item.firstName, lastName: item.lastName, branchId: item.branchId, roleId: item.roleId }, after: { firstName: input.firstName, lastName: input.lastName, branchId: input.branchId, roleId: input.roleId }, sessionsRevoked: accessChanged });
        return detail(tx, id);
    }, input.branchId);
}
export async function userAction(actor: CurrentUser, id: string, action: "activate" | "deactivate" | "revoke-sessions" | "reset-password", input: UserAction & { temporaryPassword?: string }) {
    if (actor.roleCode !== "ADMIN") throw new PermissionDeniedError("Only administrators manage users.");
    const passwordHash = action === "reset-password" && input.temporaryPassword ? await hashPassword(input.temporaryPassword) : undefined;
    return mutation(actor, id, async (tx, item) => {
        if (!item) missing(); if (item.managementVersion !== input.version) invalid("Account changed. Close and reopen it before trying again.", 409);
        if (!["activate", "deactivate", "revoke-sessions", "reset-password"].includes(action)) invalid("Unknown user action.");
        if (action === "deactivate") { if (!item.isActive) invalid("Account is already inactive.", 409); await guardChange(tx, item, actor); }
        if (action === "activate") { if (item.isActive) invalid("Account is already active.", 409); await accountRole(tx, item.branchId, item.roleId); }
        if (action === "reset-password" && (!passwordHash || id === actor.id)) invalid("Use Change password for your own account. A temporary password is required for another account.");
        const updated = await tx.user.update({ where: { id }, data: { managementVersion: { increment: 1 }, authVersion: { increment: 1 }, ...(action === "activate" ? { isActive: true } : action === "deactivate" ? { isActive: false } : action === "reset-password" ? { passwordHash, mustChangePassword: true } : {}) }, select: safeUser });
        await clearLeases(tx, id);
        await audit(tx, id, actor, action.toUpperCase().replaceAll("-", "_"), updated.managementVersion, input.reason, { sessionsRevoked: true, isActive: updated.isActive, mustChangePassword: updated.mustChangePassword });
        return detail(tx, id);
    });
}
export async function userDetail(actor: CurrentUser, id: string) { return prisma.$transaction(async tx => { await requireAdmin(tx, actor); return detail(tx, id); }); }
export async function userList(actor: CurrentUser, query: UserQuery) {
    return prisma.$transaction(async tx => {
        await requireAdmin(tx, actor);
        const number = /^USR-(\d{1,10})$/i.exec(query.search), parsed = number ? Number(number[1]) : null;
        const where: Prisma.UserWhereInput = { ...(query.active === "all" ? {} : { isActive: query.active === "true" }), ...(query.branchId ? { branchId: query.branchId } : {}), ...(query.roleId ? { roleId: query.roleId } : {}), ...(query.search ? parsed !== null && parsed > 0 && parsed <= 2147483647 ? { trackingNumber: parsed } : { OR: [{ username: { contains: query.search } }, { firstName: { contains: query.search } }, { lastName: { contains: query.search } }] } : {}) };
        const [items, totalItems] = await Promise.all([tx.user.findMany({ where, select: safeUser, skip: (query.page - 1) * 20, take: 20, orderBy: [{ trackingNumber: "asc" }] }), tx.user.count({ where })]);
        return { items, totalItems, pageSize: 20 };
    }, { isolationLevel: "RepeatableRead" });
}
export async function userOptions(actor: CurrentUser) { return prisma.$transaction(async tx => { await requireAdmin(tx, actor); return { branches: await tx.branch.findMany({ orderBy: { code: "asc" }, select: { id: true, code: true, displayName: true, type: true, isActive: true } }), roles: await tx.role.findMany({ where: { code: { in: ["ADMIN", "BM", "WM", "INV", "SP"] } }, orderBy: { code: "asc" }, select: { id: true, code: true, displayName: true } }) }; }); }
