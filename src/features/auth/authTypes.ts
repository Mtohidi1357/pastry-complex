import { RoleCode } from "@/lib/constants/roles";

export interface JwtPayload {
    authVersion?: number;

    userId: string;

    username: string;

    roleCode: RoleCode;

    branchId: string;

}

export interface CurrentUser {
    authVersion?: number;

    id: string;

    username: string;

    roleCode: RoleCode;

    branchId: string;

}

export interface LoggedInUser {
    mustChangePassword?: boolean;
    id: string,
    username: string,
    firstName: string,
    lastName: string,

    role: {
        code: string,
        name: string,
        displayName: string,
    },

    branch: {
        id: string,
        code: string,
        name: string,
        displayName: string,
        type: string,
    },
}