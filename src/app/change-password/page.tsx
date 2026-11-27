import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { authenticateToken } from "@/features/auth/authMiddleware";
import ChangePasswordForm from "@/features/auth/ChangePasswordForm";
export default async function Page() {
    const token = (await cookies()).get("token")?.value; if (!token) redirect("/login");
    const user = await authenticateToken(token, true).catch(() => null); if (!user) redirect("/login");
    return <ChangePasswordForm />;
}
