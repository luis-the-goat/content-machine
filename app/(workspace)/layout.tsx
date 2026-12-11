import { requireChatGPTUser, chatGPTSignOutPath } from "../chatgpt-auth";
import { Shell } from "@/components/content-machine/shell";
export const dynamic = "force-dynamic";
export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) { const user = await requireChatGPTUser("/panel"); return <Shell name={user.displayName} email={user.email} signOut={chatGPTSignOutPath()}>{children}</Shell>; }
