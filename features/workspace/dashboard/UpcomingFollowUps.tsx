import { ArrowUpRight } from "lucide-react";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";

interface FollowUp {
  task: string;
  person: string;
  date: string;
  phone?: string;
}

const followUps: FollowUp[] = [
  { task: "Invite to service", person: "Michael Dlamini", date: "May 22", phone: "08012345678" },
  { task: "Pray together", person: "Joseph Banda", date: "May 24", phone: "08023456789" },
  { task: "Send Bible passage", person: "Ruth Achieng", date: "May 25" },
  { task: "Pray together", person: "Hannah Osei", date: "May 25", phone: "07034567890" },
  { task: "Home visit", person: "Lydia Ofori", date: "May 25" },
];

export default function UpcomingFollowUps() {
  return (
    <div
      className="bg-white rounded-2xl p-5 flex flex-col"
      style={{ border: "1px solid var(--color-border-card)" }}
    >
      <div className="flex justify-between items-center mb-4">
        <h3
          className="font-bold"
          style={{ fontSize: 'var(--font-size-lg)', color: "var(--color-heading)" }}
        >
          Upcoming follow-ups
        </h3>
        <button className="flex items-center gap-1 font-semibold text-sm text-primary hover:text-primary-bright transition-colors duration-150">
          View all <ArrowUpRight size={14} />
        </button>
      </div>
      <div className="flex flex-col gap-2">
        {followUps.map((item, i) => (
          <div
            key={i}
            className="flex items-center justify-between rounded-xl px-4 py-3"
            style={{ border: "1px solid var(--color-surface-hover)" }}
          >
            <div className="min-w-0 flex-1">
              <p
                className="font-semibold truncate"
                style={{ fontSize: 'var(--font-size-md)', color: "var(--color-heading)" }}
              >
                {item.task}
              </p>
              <p
                className="truncate"
                style={{ fontSize: 'var(--font-size-sm)', color: "var(--color-primary-bright)" }}
              >
                {item.person}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0 ml-4">
              {item.phone && (
                <WhatsAppButton phone={item.phone} contactName={item.person} variant="icon" />
              )}
              <p
                className="font-medium"
                style={{ fontSize: 'var(--font-size-sm)', color: "var(--color-subtle)" }}
              >
                {item.date}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
