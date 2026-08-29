"use client";

import { useMemo, useState } from "react";
import { CalendarDays, Sparkles, User } from "lucide-react";
import { usePharmaFlowStore } from "@/lib/store";
import { TODAY_ISO } from "@/lib/mock-data";
import { SectionCard } from "@/components/ui/Card";
import { Badge, bookingStatusVariant } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { MiniCalendar } from "@/components/bookings/MiniCalendar";
import type { Booking } from "@/lib/types";
import { cn, parseLocalIso } from "@/lib/utils";

export default function BookingsPage() {
  const bookings = usePharmaFlowStore((s) => s.bookings);
  const bookingActivity = usePharmaFlowStore((s) => s.bookingActivity);
  const [selectedIso, setSelectedIso] = useState(TODAY_ISO);
  const [openBooking, setOpenBooking] = useState<Booking | null>(null);

  const markedDates = useMemo(() => new Set(bookings.map((b) => b.isoDate)), [bookings]);

  const dayBookings = useMemo(
    () =>
      bookings
        .filter((b) => b.isoDate === selectedIso)
        .sort((a, b) => a.time.localeCompare(b.time)),
    [bookings, selectedIso]
  );

  const isToday = selectedIso === TODAY_ISO;

  return (
    <div className="mx-auto max-w-6xl px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-stone-900">Bookings</h1>
        <p className="text-sm text-stone-500 mt-1.5">Manage appointments across Apotek Nord</p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <SectionCard
          title={isToday ? "Today's appointments" : "Appointments"}
          subtitle={parseLocalIso(selectedIso).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
          className="lg:col-span-2"
        >
          {dayBookings.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-12 text-stone-400">
              <CalendarDays className="size-7" />
              <p className="text-sm">No appointments on this day.</p>
            </div>
          ) : (
            <ul className="space-y-2">
              {dayBookings.map((b) => (
                <li key={b.id}>
                  <button
                    onClick={() => setOpenBooking(b)}
                    className={cn(
                      "w-full flex items-center gap-4 rounded-xl border px-4 py-3.5 text-left transition-colors hover:border-brand-300 hover:bg-brand-50/40 cursor-pointer",
                      b.isNew ? "border-brand-300 bg-brand-50/60" : "border-border-subtle bg-surface"
                    )}
                  >
                    <div className="w-14 shrink-0 text-sm font-semibold text-stone-800 tabular-nums">{b.time}</div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-stone-900 truncate">{b.service}</p>
                      <p className="text-xs text-stone-500 truncate flex items-center gap-1 mt-0.5">
                        <User className="size-3" /> {b.customerName}
                      </p>
                    </div>
                    {b.isNew && (
                      <Badge variant="info" className="shrink-0">
                        <Sparkles className="size-3" /> New
                      </Badge>
                    )}
                    {b.createdBy === "ai" && !b.isNew && (
                      <span className="shrink-0 text-[11px] text-stone-400">Booked by AI</span>
                    )}
                    <Badge variant={bookingStatusVariant(b.status)} className="shrink-0 capitalize">
                      {b.status}
                    </Badge>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <div className="space-y-5">
          <SectionCard title="Calendar">
            <MiniCalendar markedDates={markedDates} selectedIso={selectedIso} onSelect={setSelectedIso} />
          </SectionCard>

          <SectionCard title="AI booking activity" subtitle="This month">
            <div className="space-y-4">
              <StatRow label="Booked by AI" value={bookingActivity.bookedByAI} />
              <StatRow label="Rescheduled by AI" value={bookingActivity.rescheduledByAI} />
              <StatRow label="Cancelled by AI" value={bookingActivity.cancelledByAI} />
            </div>
          </SectionCard>
        </div>
      </div>

      {openBooking && (
        <Modal title="Appointment details" onClose={() => setOpenBooking(null)}>
          <div className="space-y-4">
            <div>
              <p className="text-xs text-stone-400">Service</p>
              <p className="text-sm font-medium text-stone-900">{openBooking.service}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-stone-400">Date</p>
                <p className="text-sm font-medium text-stone-900">{openBooking.dateLabel}</p>
              </div>
              <div>
                <p className="text-xs text-stone-400">Time</p>
                <p className="text-sm font-medium text-stone-900">{openBooking.time}</p>
              </div>
            </div>
            <div>
              <p className="text-xs text-stone-400">Customer</p>
              <p className="text-sm font-medium text-stone-900">{openBooking.customerName}</p>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-border-subtle">
              <span className="text-xs text-stone-400">
                {openBooking.createdBy === "ai" ? "Booked by PharmaFlow AI" : "Booked by staff"}
              </span>
              <Badge variant={bookingStatusVariant(openBooking.status)} className="capitalize">
                {openBooking.status}
              </Badge>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

function StatRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-stone-600">{label}</span>
      <span className="text-lg font-semibold text-stone-900 tabular-nums">{value}</span>
    </div>
  );
}
