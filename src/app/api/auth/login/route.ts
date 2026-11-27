import { success, failure } from "@/lib/centralResponse";
import { ZodError } from "zod";
import { ApiErrorCode } from "@/types/api";
import { loginSchema } from "@/features/auth/authSchema";
import { AuthenticationError } from "@/errors/AuthenticationError";
import { login } from "@/features/auth/authService";
export async function POST(req: Request) {
    try { const session = await login(loginSchema.parse(await req.json())), response = success({ message: "Login completed.", token: session }, 201); response.headers.set("Cache-Control", "private, no-store"); return response; }
    catch (error) {
        if (error instanceof AuthenticationError) return failure(error.code, error.message, error.status);
        if (error instanceof ZodError || error instanceof SyntaxError) return failure(ApiErrorCode.VALIDATION_ERROR, "Check your username and password.", 400);
        console.error("Login failed."); return failure(ApiErrorCode.UNKNOWN_ERROR, "Failed to login.", 500);
    }
}
