import { CardNotifications, transformImagoNotifications } from '@/components/card-notifications';
import { notificationsData } from '@/data/notifications';
import type { Notification, ImagoNotificationsResponse } from '@/data/notifications';
import MainLayout from '@/layouts/main-layout';
import { apiCall } from '@/api';
import { useEffect, useRef, useState } from 'react';
import { ClipLoader } from 'react-spinners';

interface ProfileStats {
    totalViews: number;
    totalViewsLabel: string;
    weeklyViews: number;
    weeklyViewsLabel: string;
}

/** Play a pleasant chime sound using Web Audio API */
function playNotificationSound() {
    try {
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const now = ctx.currentTime;

        // Two-tone chime: C5 then E5
        const notes = [523.25, 659.25];
        notes.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.type = 'sine';
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(0, now + i * 0.15);
            gain.gain.linearRampToValueAtTime(0.15, now + i * 0.15 + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.15 + 0.4);
            osc.start(now + i * 0.15);
            osc.stop(now + i * 0.15 + 0.4);
        });
    } catch {
        // Audio not supported — ignore silently
    }
}

export default function Notifications() {
    const [loading, setLoading] = useState(true);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [profileStats, setProfileStats] = useState<ProfileStats | undefined>();
    const [error, setError] = useState<string | null>(null);
    const soundPlayed = useRef(false);

    useEffect(() => {
        async function fetchNotifications() {
            try {
                const response: any = await apiCall('post', '/notifications', {});
                const data: ImagoNotificationsResponse = response?.data;

                if (data?.Notification) {
                    const transformed = transformImagoNotifications(data.Notification);
                    setNotifications(transformed);

                    // Play sound if there are unread notifications
                    const hasUnread = transformed.some((n) => !n.read);
                    if (hasUnread && !soundPlayed.current) {
                        soundPlayed.current = true;
                        playNotificationSound();
                    }
                } else {
                    setNotifications([]);
                }

                if (data?.ProfileViews || data?.SevenDayViews) {
                    setProfileStats({
                        totalViews: data.ProfileViews?.NbR ?? 0,
                        totalViewsLabel: data.ProfileViews?.Label ?? 'Profile Views',
                        weeklyViews: data.SevenDayViews?.NbR ?? 0,
                        weeklyViewsLabel: data.SevenDayViews?.Label ?? 'Weekly Views',
                    });
                }
            } catch (err) {
                console.error('Failed to fetch notifications', err);
                setError('Could not load notifications');
                setNotifications(notificationsData);
            } finally {
                setLoading(false);
            }
        }

        fetchNotifications();
    }, []);

    return (
        <MainLayout>
            <div className="min-h-screen bg-background p-4 md:p-6">
                <div className="mx-auto max-w-lg">
                    {loading ? (
                        <div className="flex items-center justify-center py-20">
                            <ClipLoader loading={loading} size={40} color="#6C5CE7" aria-label="Loading Spinner" />
                        </div>
                    ) : (
                        <>
                            {error && (
                                <div className="mb-4 rounded-xl bg-amber-500/10 border border-amber-500/20 p-3 text-sm text-amber-400">
                                    {error} — showing cached data
                                </div>
                            )}
                            <CardNotifications notifications={notifications} profileStats={profileStats} />
                        </>
                    )}
                </div>
            </div>
        </MainLayout>
    );
}
