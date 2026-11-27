import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { authenticateToken } from "@/features/auth/authMiddleware";
import UsersWorkspace from "@/features/userManagement/UsersWorkspace";
export default async function Page() {
    const token = (await cookies()).get("token")?.value; if (!token) redirect("/login");
    const user = await authenticateToken(token).catch(() => null);
    if (!user) redirect("/login"); if (user.roleCode !== "ADMIN") redirect("/dashboard/inbox");
    return <UsersWorkspace actorId={user.id} />;
}
