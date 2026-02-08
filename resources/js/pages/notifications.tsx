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

/**
 * Mobile-compatible notification sound using Web Audio API.
 *
 * Mobile browsers (iOS Safari, Chrome Android) — and even desktop Chrome
 * after a fresh page load — block AudioContext until a user gesture.
 *
 * Strategy:
 *   1. Try to play immediately (works when context is already 'running').
 *   2. If the context is 'suspended', queue the sound and register
 *      persistent gesture listeners that resume + play on the very
 *      next tap, click, or key press.
 */
let _audioCtx: AudioContext | null = null;

function getOrCreateCtx(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!_audioCtx) {
        try {
            _audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        } catch {
            return null;
        }
    }
    return _audioCtx;
}

/** Two-tone chime: C5 → E5 */
function playChime(ctx: AudioContext) {
    const now = ctx.currentTime;
    [523.25, 659.25].forEach((freq, i) => {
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
}

/* ---- Deferred-play machinery (for suspended AudioContext) ---- */
let _wantPlay = false;   // true = we want to play but context is locked
let _listenersUp = false; // true = gesture listeners are currently registered

function _onGesture() {
    if (!_wantPlay) return;          // nothing queued — ignore
    const ctx = _audioCtx;
    if (!ctx) return;

    const fire = () => {
        if (_wantPlay) {
            _wantPlay = false;
            playChime(ctx);
            _teardownListeners();
        }
    };

    if (ctx.state === 'suspended') {
        ctx.resume().then(fire).catch(() => {});
    } else {
        fire();
    }
}

function _setupListeners() {
    if (_listenersUp) return;
    _listenersUp = true;
    document.addEventListener('touchstart', _onGesture, true);
    document.addEventListener('touchend', _onGesture, true);
    document.addEventListener('click', _onGesture, true);
    document.addEventListener('keydown', _onGesture, true);
}

function _teardownListeners() {
    if (!_listenersUp) return;
    document.removeEventListener('touchstart', _onGesture, true);
    document.removeEventListener('touchend', _onGesture, true);
    document.removeEventListener('click', _onGesture, true);
    document.removeEventListener('keydown', _onGesture, true);
    _listenersUp = false;
}

/** Play a pleasant chime — works on desktop AND mobile */
function playNotificationSound() {
    try {
        const ctx = getOrCreateCtx();
        if (!ctx) return;

        // Context is running → play right now (desktop happy-path)
        if (ctx.state === 'running') {
            playChime(ctx);
            return;
        }

        // Context is suspended → queue for the next user gesture
        _wantPlay = true;
        _setupListeners();

        // Also try to resume now — on some browsers it resolves immediately
        // if the page already has gesture-based "user activation" credit.
        ctx.resume()
            .then(() => {
                if (_wantPlay && ctx.state === 'running') {
                    _wantPlay = false;
                    playChime(ctx);
                    _teardownListeners();
                }
            })
            .catch(() => {});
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

                    // Play sound once if there are unread notifications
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

        return () => {
            // Clean up gesture listeners on unmount
            _teardownListeners();
        };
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
