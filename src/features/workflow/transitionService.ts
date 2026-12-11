import { AppError } from "@/errors/AppError";
import { ApiErrorCode } from "@/types/api";
import { postRequestProduction } from "../workshop/requestProduction";
import { postRequestReceiving } from "../stock/requestReceiving";
import { dailyRequestRepository } from "@/features/dailyRequest/dailyRequestRepository";
import type { Prisma } from "@/generated/prisma/client";
import {
    validTransition,
    getTargetStatus,
    getTargetUser,
    // getTargetUser
} from "./transitionValidator";
import {applyTransitionEffects} from "./transitionEffects";
import {ensureTransitionPreconditions} from "./transitionRequirements";
import { canPerformAction } from "./permissionService";
import { PermissionDeniedError } from "@/errors/PermissionDeniedError";
import { InvalidTransitionError } from "@/errors/InvalidTransitionError";
import type { CurrentUser } from "../auth/authTypes";
import { Roles } from "@/lib/constants/roles";
import { BusinessError } from "@/errors/BusinessError";
import { BusinessErrorCode } from "@/types/business";
import { WorkflowAction } from "./wrokFlowDefinition";
import { requestPolicy } from "../dailyRequest/requestPolicy";
import { withRequestEditLease } from "../dailyRequest/withRequestEditLease";

export interface TransitionRequest {
    requestId: string;

    currentUser: CurrentUser;

    action: WorkflowAction;

    note?: string;
    editorToken?: string;
}

export async function transition(
    request: TransitionRequest
) {
    return withRequestEditLease(request.requestId, request.currentUser, request.editorToken, async (tx) => {
        const dailyRequest =
            await dailyRequestRepository.findByIdWithLines(
                tx,
                request.requestId,
            );
        if (!dailyRequest) {
            throw new BusinessError(
                BusinessErrorCode.REQUEST_NOT_FOUND_ERROR,
                "Daily request not found."
            );
        };

        if(request.currentUser.id !== dailyRequest.assignedToId){
            throw new BusinessError(
                BusinessErrorCode.ASSIGNMENT_MISMATCH_ERROR,
                `This request is not assigned to the user ${request.currentUser.username}.`
            )
        }
        //Prohibiting inventory submission if no line exists ...
        await ensureTransitionPreconditions(
            dailyRequest,
            request.action,
        );

        // Preconditions throw when the transition cannot proceed.

        const targetStatus =
            getTargetStatus(request.action);

        if (targetStatus === undefined) {
            throw new BusinessError(
                BusinessErrorCode.NOT_A_WORKFLOW_TRANSITION,
                "This action is not a workflow transition."
            );
        }
        if (
            !validTransition(
                dailyRequest.status,
                targetStatus
            )
        ) {
            throw new InvalidTransitionError(
                dailyRequest.status,
                targetStatus
            );
        }

        const branchMatch = (dailyRequest.branchId === request.currentUser.branchId);
        if (!branchMatch && request.currentUser.roleCode !== Roles.WM) {
            throw new BusinessError(
                BusinessErrorCode.BRANCH_MISMATCH_ERROR,
                "You can not perform this transition for another branch."
            );
        }

        const permission =
            canPerformAction({
                roleCode: request.currentUser.roleCode,

                currentStatus: dailyRequest.status,

                action: request.action,
            });
        if (!permission.allowed) {
            throw new PermissionDeniedError(
                permission.reason
            );
        }

        const updateData: Prisma.DailyRequestUpdateInput = { status: targetStatus };
        if (request.action === WorkflowAction.CANCEL_REQUEST) {
            const delivery = await tx.workshopDelivery.findUnique({ where: { sourceRequestId: request.requestId } });
            if (delivery?.status === "DISPATCHED") throw new AppError(ApiErrorCode.VALIDATION_ERROR, "Goods for this request are in transit. Confirm receiving or return the outstanding goods before cancelling the request.", 409);
            const cancellation = requestPolicy.canCancel({ request: dailyRequest, currentUser: request.currentUser });
            if (!cancellation.allowed) throw new PermissionDeniedError(cancellation.reason);
            // Cancellation ends the assignment; it has no next workflow user.
            updateData.assignedTo = { disconnect: true };
        } else if (request.action === WorkflowAction.CLOSE_REQUEST) {
            updateData.assignedTo = {disconnect: true};
        } else if (request.action === WorkflowAction.START_PRODUCTION){
            // Keep the same assigned to and     
        } else {
            let recipientWhere: Prisma.UserWhereInput;
            let recipientDescription: string;

            if ( request.action === WorkflowAction.SUBMIT_INVENTORY || 
                request.action === WorkflowAction.COMPLETE_PRODUCTION
            ) {
                recipientWhere = {
                branchId: dailyRequest.branchId,
                role: { is: { code: 
                    Roles.BM
                }},
                branch: {
                    is: {
                        isActive: true,
                        type: "SALES",
                    },
                },
            };
            recipientDescription = "branch manager in this request's branch";
        } else if (request.action === WorkflowAction.SUBMIT_MANAGER) {
            recipientWhere = {
                role: { is:{ code:
                    Roles.BM
                }
                },
                branch: {
                    is: {
                        isActive: true,
                        type: "BAKERY",
                    },
                },
            };
            recipientDescription = "workshop manager";
        } else {
            throw new AppError(
                ApiErrorCode.VALIDATION_ERROR, "No recipient rules is configured for this action.",
                409,
            );
        }

        const recipients = await tx.user.findMany({
            where: {
                ...recipientWhere,
                isActive: true,
                mustChangePassword: false,
            },
            select: {id: true},
            take: 2,
        });

        if (recipients.length === 0) {
            throw new AppError(
                ApiErrorCode.VALIDATION_ERROR,
                `No eligible ${recipientDescription} was found. Ask the administrator to activate an account and ensure its initial password change is complete.`,
                409,
            );

        }

        if ( recipients.length > 1) {
            throw new AppError(
                ApiErrorCode.VALIDATION_ERROR,
                `Multipl eligible users match the next ${recipientDescription},
                Explicit recipient routing must be configured before submitting.`,
                409,
            );
        }

            updateData.assignedTo = { connect: { id: recipients[0].id } };
        }

        const closedAt = new Date();
        const stockReceiptId = request.action === WorkflowAction.CLOSE_REQUEST
            ? await postRequestReceiving(tx, dailyRequest, request.currentUser, closedAt)
            : null;
        const workshopReceiptId = request.action === WorkflowAction.COMPLETE_PRODUCTION
            ? await postRequestProduction(tx, dailyRequest, request.currentUser, closedAt)
            : null;
        const timeStampedUpdate =
            await applyTransitionEffects(
                updateData,
                targetStatus,
                closedAt,
            );
        const updatedRequest = await tx.dailyRequest.update({
                where: {
                    id: request.requestId,
                    status: dailyRequest.status,
                    assignedToId: dailyRequest.assignedToId,
                    updatedAt: dailyRequest.updatedAt,
                    deletedAt: null,
                },
                data: timeStampedUpdate,
            }).catch((error: unknown) => {
                if (typeof error === "object" && error !== null &&
                    "code" in error && error.code === "P2025") {
                    throw new BusinessError(
                        BusinessErrorCode.REQUEST_CHANGED,
                        "This request changed. Refresh it before trying again.",
                        409,
                    );
                }
                throw error;
            });
            const history = await dailyRequestRepository.createHistory(
                tx,
                {

                    dailyRequestId: request.requestId,

                    userId: request.currentUser.id,

                    fromStatus: dailyRequest.status,

                    toStatus: targetStatus,

                    action: request.action,
                    note: request.note,
                },
            );
            return {
                updatedRequest,
                history,
                stockReceiptId,
                workshopReceiptId,
            };
    }, request.action !== WorkflowAction.START_PRODUCTION, (dailyRequest) => {
        if (request.action === WorkflowAction.CANCEL_REQUEST) {
            const permission = requestPolicy.canCancel({ request: dailyRequest, currentUser: request.currentUser });
            if (!permission.allowed) throw new PermissionDeniedError(permission.reason);
        }
    }, request.action === WorkflowAction.COMPLETE_PRODUCTION ? "WORKSHOP" : request.action === WorkflowAction.CLOSE_REQUEST);
}
