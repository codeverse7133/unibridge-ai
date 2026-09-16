import { useEffect, useState } from 'react';
import { CalendarDays, Check, Clock3, MapPin, UsersRound } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { api } from '@/lib/api';
import { toast } from 'sonner';

type CareerEvent = { id: string; title: string; eventType: string; startsAt: string; endsAt?: string; location?: string; description?: string };

export default function StudentEvents() {
    const [events, setEvents] = useState<CareerEvent[]>([]);
    const [registered, setRegistered] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.events()
            .then((response) => setEvents(response.data))
            .catch(() => toast.error('Could not load career events'))
            .finally(() => setLoading(false));
    }, []);

    const register = async (eventId: string) => {
        try {
            await api.registerForEvent(eventId);
            setRegistered((current) => (current.includes(eventId) ? current : [...current, eventId]));
            toast.success('You are registered for this event');
        } catch {
            toast.error('Could not register for this event');
        }
    };

    return (
        <AppShell>
            <div className="mx-auto max-w-[1200px] px-5 py-7 sm:px-8 sm:py-9 lg:px-10">
                <div className="mb-8">
                    <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#91a09e]">Student workspace / Career events</p>
                    <h1 className="text-[32px] font-extrabold tracking-[-0.055em] text-[#132238]">
                        Find your next <span className="text-[#df7469]">connection.</span>
                    </h1>
                    <p className="mt-2 text-[13px] text-[#71808e]">Meet the teams and people who can help shape your next chapter.</p>
                </div>
                {loading ? (
                    <div className="rounded-[22px] bg-white p-8 text-center text-[12px] font-semibold text-[#8c989d]">Loading career events…</div>
                ) : events.length === 0 ? (
                    <EmptyEvents />
                ) : (
                    <div className="grid gap-4 lg:grid-cols-2">
                        {events.map((event, index) => (
                            <article
                                key={event.id}
                                className="rounded-[22px] border border-[#e4e9df] bg-white p-5 transition hover:-translate-y-0.5 hover:border-[#cbd9b4] sm:p-6"
                            >
                                <div className="mb-5 flex items-start justify-between">
                                    <div
                                        className={`flex h-12 w-12 items-center justify-center rounded-2xl ${index % 2 ? 'bg-[#f8dfd2] text-[#b45d51]' : 'bg-[#dcebb1] text-[#648030]'}`}
                                    >
                                        <CalendarDays size={20} />
                                    </div>
                                    <span className="rounded-full bg-[#f4f6f1] px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wider text-[#7d8a87]">
                                        {event.eventType.replace(/_/g, ' ')}
                                    </span>
                                </div>
                                <h2 className="text-[17px] font-extrabold tracking-[-0.03em] text-[#24364a]">{event.title}</h2>
                                <p className="mt-2 text-[11px] leading-5 text-[#839099]">
                                    {event.description ?? 'A university-connected event for students and verified employers.'}
                                </p>
                                <div className="mt-5 space-y-2 text-[10px] font-semibold text-[#7c898f]">
                                    <p className="flex items-center gap-2">
                                        <Clock3 size={13} className="text-[#91b04e]" /> {new Date(event.startsAt).toLocaleString()}
                                    </p>
                                    <p className="flex items-center gap-2">
                                        <MapPin size={13} className="text-[#91b04e]" /> {event.location ?? 'Location to be announced'}
                                    </p>
                                </div>
                                <button
                                    onClick={() => void register(event.id)}
                                    disabled={registered.includes(event.id)}
                                    className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#132238] py-3 text-[11px] font-bold text-white transition hover:bg-[#203654] disabled:bg-[#edf3de] disabled:text-[#648030]"
                                >
                                    {registered.includes(event.id) ? (
                                        <>
                                            <Check size={14} /> Registered
                                        </>
                                    ) : (
                                        <>
                                            <UsersRound size={14} /> Register for event
                                        </>
                                    )}
                                </button>
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </AppShell>
    );
}

function EmptyEvents() {
    return (
        <div className="rounded-[22px] border border-dashed border-[#d7dfd0] bg-white p-12 text-center">
            <CalendarDays className="mx-auto mb-4 text-[#91b04e]" size={28} />
            <h2 className="text-[19px] font-extrabold text-[#132238]">No events are scheduled yet</h2>
            <p className="mx-auto mt-2 max-w-sm text-[12px] leading-5 text-[#839099]">
                Your university and employer partners will publish career events here.
            </p>
        </div>
    );
}
