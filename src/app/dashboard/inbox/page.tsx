import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { authenticateToken } from "@/features/auth/authMiddleware";
import InboxForm from "@/features/dashboard/InboxForm";
import SalesWorkspace from "@/features/sales/SalesWorkspace";
export default async function InboxPage() {
    const token = (await cookies()).get("token")?.value; if (!token) redirect("/login");
    const user = await authenticateToken(token).catch(() => null); if (!user) redirect("/login");
    if (user.roleCode === "SP") return <SalesWorkspace inboxMode />;
    return <main className="min-h-screen w-full min-w-0 bg-[#faf5ed] text-[#39291f]"><InboxForm /></main>;
}
