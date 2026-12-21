import type { Metadata } from "next";
import { getStore } from "@/lib/store";
import { requireUser } from "@/lib/session";
import { InboxClient } from "@/components/notifications/inbox-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Notifications & Emails",
  description: "Your simulated PropertyYield email inbox: rental payouts, investment confirmations, wallet receipts and property alerts.",
};

export default async function NotificationsPage() {
  const user = await requireUser("/notifications");
  const emails = await getStore().getEmails(user.id);
  const sorted = [...emails].sort(
    (a, b) => new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime()
  );

  return (
    <InboxClient
      initialEmails={sorted}
      userEmail={user.email}
      notificationPrefs={user.notificationPrefs}
    />
  );
}
