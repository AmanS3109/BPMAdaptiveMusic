import { useState, useEffect, useRef, useCallback, useMemo } from 'react';

// --- Music mood categories mapped to BPM ranges ---
interface MusicMood {
    label: string;
    emoji: string;
    color: string;
    youtubeId: string;
    description: string;
}

const MUSIC_MOODS: { maxBpm: number; mood: MusicMood }[] = [
    {
        maxBpm: 95,
        mood: {
            label: 'Chill Ambient',
            emoji: '🌙',
            color: '#a78bfa',
            youtubeId: '4xDzrJKXOOY', // Synthwave radio (Lofi Girl)
            description: 'Slow, dreamy ambient vibes',
        },
    },
    {
        maxBpm: 120,
        mood: {
            label: 'Lofi Chill',
            emoji: '☕',
            color: '#60a5fa',
            youtubeId: 'jfKfPfyJRdk', // Lofi Girl main stream
            description: 'Classic lofi hip hop beats',
        },
    },
    {
        maxBpm: 145,
        mood: {
            label: 'Focused Flow',
            emoji: '🎯',
            color: '#34d399',
            youtubeId: 'jfKfPfyJRdk', // Lofi Girl main (good for moderate typing)
            description: 'Steady beats for deep focus',
        },
    },
    {
        maxBpm: Infinity,
        mood: {
            label: 'High Energy',
            emoji: '⚡',
            color: '#f472b6',
            youtubeId: '7NOSDKb0HlU', // Chillhop Raccoon stream
            description: 'Upbeat vibes for fast typing',
        },
    },
];

function getMoodForBpm(bpm: number): MusicMood {
    for (const entry of MUSIC_MOODS) {
        if (bpm <= entry.maxBpm) return entry.mood;
    }
    return MUSIC_MOODS[MUSIC_MOODS.length - 1].mood;
}

const App: React.FC = () => {
    const [content, setContent] = useState('');
    const [theme, setTheme] = useState<'dark' | 'light'>('dark');
    const [notification, setNotification] = useState<string | null>(null);

    // Music state
    const [isMusicPlaying, setIsMusicPlaying] = useState(false);
    const [isBpmPlaying, setIsBpmPlaying] = useState(false);
    const [bpm, setBpm] = useState(120.0);
    const [activeMood, setActiveMood] = useState<MusicMood>(getMoodForBpm(120));
    const [lockedMood, setLockedMood] = useState<MusicMood | null>(null);

    // Typing metrics
    const [cpm, setCpm] = useState(0);
    const [totalKeystrokes, setTotalKeystrokes] = useState(0);

    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const keystrokesRef = useRef<number[]>([]);
    const notificationTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const bpmIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const lastMoodChangeRef = useRef<number>(0);

    // Current effective mood (locked or auto)
    const currentMood = lockedMood || activeMood;

    // YouTube embed URL
    const youtubeEmbedUrl = useMemo(() => {
        return `https://www.youtube.com/embed/${currentMood.youtubeId}?autoplay=1&controls=1`;
    }, [currentMood.youtubeId]);

    // Calculate words and characters
    const charCount = content.length;
    const wordCount = content.trim() === '' ? 0 : content.trim().split(/\s+/).length;

    // Show notification
    const showNotification = useCallback((message: string) => {
        setNotification(message);
        if (notificationTimeoutRef.current) {
            clearTimeout(notificationTimeoutRef.current);
        }
        notificationTimeoutRef.current = setTimeout(() => {
            setNotification(null);
        }, 3000);
    }, []);

    // Handle save
    const handleSave = useCallback(() => {
        window.electronAPI.saveFile(content);
    }, [content]);

    // Handle open
    const handleOpen = useCallback(() => {
        window.electronAPI.openFile();
    }, []);

    // Set up IPC listeners
    useEffect(() => {
        window.electronAPI.onSaveSuccess((filePath: string) => {
            const fileName = filePath.split(/[/\\]/).pop();
            showNotification(`✅ Saved to ${fileName}`);
        });

        window.electronAPI.onFileOpened((fileContent: string) => {
            setContent(fileContent);
            showNotification('📂 File opened');
        });

        window.electronAPI.onThemeToggle((newTheme: 'dark' | 'light') => {
            setTheme(newTheme);
        });

        window.electronAPI.onTriggerSave(() => {
            document.dispatchEvent(new Event('electron-save'));
        });

        window.electronAPI.onTriggerOpen(() => {
            window.electronAPI.openFile();
        });

        return () => {
            window.electronAPI.removeAllListeners('save-success');
            window.electronAPI.removeAllListeners('open-file-content');
            window.electronAPI.removeAllListeners('theme-toggle');
            window.electronAPI.removeAllListeners('trigger-save');
            window.electronAPI.removeAllListeners('trigger-open');
        };
    }, [showNotification]);

    // Listen for electron-save custom event
    useEffect(() => {
        const handler = () => handleSave();
        document.addEventListener('electron-save', handler);
        return () => document.removeEventListener('electron-save', handler);
    }, [handleSave]);

    // Apply theme to HTML element
    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
    }, [theme]);

    // --- BPM / CPM Calculation from typing ---
    const handleKeyDown = useCallback(() => {
        const now = Date.now();
        keystrokesRef.current.push(now);
        setTotalKeystrokes(prev => prev + 1);

        // Keep only keystrokes from last 5 seconds
        const fiveSecondsAgo = now - 5000;
        keystrokesRef.current = keystrokesRef.current.filter(t => t > fiveSecondsAgo);

        const kps = keystrokesRef.current.length / 5;
        setCpm(Math.round(kps * 60));

        // Map typing speed to BPM: idle → 80, moderate → 120, fast → 180
        const newBpm = Math.min(180, Math.max(80, 80 + (kps / 6) * 100));
        setBpm(parseFloat(newBpm.toFixed(1)));
    }, []);

    // Decay typing speed when not typing
    useEffect(() => {
        const interval = setInterval(() => {
            const now = Date.now();
            const fiveSecondsAgo = now - 5000;
            keystrokesRef.current = keystrokesRef.current.filter(t => t > fiveSecondsAgo);

            const kps = keystrokesRef.current.length / 5;
            setCpm(Math.round(kps * 60));

            const newBpm = Math.min(180, Math.max(80, 80 + (kps / 6) * 100));
            setBpm(parseFloat(newBpm.toFixed(1)));
        }, 500);

        return () => clearInterval(interval);
    }, []);

    // --- Auto-update music mood based on BPM (with debounce) ---
    useEffect(() => {
        const newMood = getMoodForBpm(bpm);
        if (newMood.label !== activeMood.label) {
            const now = Date.now();
            // Only change mood if 3+ seconds since last change (prevents rapid flickering)
            if (now - lastMoodChangeRef.current > 3000) {
                setActiveMood(newMood);
                lastMoodChangeRef.current = now;

                // If music is playing and not locked, notify about mood change
                if (isMusicPlaying && !lockedMood) {
                    showNotification(`${newMood.emoji} Mood: ${newMood.label} — ${newMood.description}`);
                }
            }
        }
    }, [bpm, activeMood.label, isMusicPlaying, lockedMood, showNotification]);

    // --- Play BPM metronome using Web Audio API ---
    const playClick = useCallback(() => {
        if (!audioContextRef.current) {
            audioContextRef.current = new AudioContext();
        }
        const ctx = audioContextRef.current;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = 800;
        osc.type = 'sine';
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.08);
    }, []);

    const toggleBpm = useCallback(() => {
        if (isBpmPlaying) {
            if (bpmIntervalRef.current) {
                clearInterval(bpmIntervalRef.current);
                bpmIntervalRef.current = null;
            }
            setIsBpmPlaying(false);
        } else {
            playClick();
            const ms = (60 / bpm) * 1000;
            bpmIntervalRef.current = setInterval(() => {
                playClick();
            }, ms);
            setIsBpmPlaying(true);
        }
    }, [isBpmPlaying, bpm, playClick]);

    // Update metronome interval when BPM changes while playing
    useEffect(() => {
        if (isBpmPlaying && bpmIntervalRef.current) {
            clearInterval(bpmIntervalRef.current);
            const ms = (60 / bpm) * 1000;
            bpmIntervalRef.current = setInterval(() => {
                playClick();
            }, ms);
        }
    }, [bpm, isBpmPlaying, playClick]);

    // Cleanup metronome on unmount
    useEffect(() => {
        return () => {
            if (bpmIntervalRef.current) {
                clearInterval(bpmIntervalRef.current);
            }
        };
    }, []);

    // --- Toggle Music ---
    const toggleMusic = useCallback(() => {
        if (isMusicPlaying) {
            setLockedMood(null); // clear lock when stopping
        }
        setIsMusicPlaying(prev => !prev);
    }, [isMusicPlaying]);

    // --- Lock/Unlock mood (manual override) ---
    const toggleMoodLock = useCallback(() => {
        if (lockedMood) {
            setLockedMood(null);
            showNotification('🔓 Mood unlocked — auto-adapting to your typing speed');
        } else {
            setLockedMood(activeMood);
            showNotification(`🔒 Mood locked to ${activeMood.emoji} ${activeMood.label}`);
        }
    }, [lockedMood, activeMood, showNotification]);

    // Toggle theme from UI
    const toggleTheme = useCallback(() => {
        setTheme(prev => prev === 'dark' ? 'light' : 'dark');
    }, []);

    return (
        <div className="app-container">
            {/* Stats Bar */}
            <div className="stats-bar">
                <div className="stats-left">
                    <span className="stat-item stat-bpm">
                        <strong>BPM: {bpm.toFixed(1)}</strong>
                    </span>
                    <span className="stat-item">{cpm} CPM</span>
                    <span className="stat-item">Keystrokes: {totalKeystrokes}</span>
                </div>
                <div className="stats-right">
                    <button className="toolbar-btn" onClick={handleOpen} title="Open File">
                        📂 Open
                    </button>
                    <button className="toolbar-btn" onClick={handleSave} title="Save File">
                        💾 Save
                    </button>
                    <button
                        className={`btn-play-bpm ${isBpmPlaying ? 'active' : ''}`}
                        onClick={toggleBpm}
                    >
                        {isBpmPlaying ? 'Stop BPM' : 'Play BPM'}
                    </button>
                    <button
                        className={`btn-lofi ${isMusicPlaying ? 'playing' : ''}`}
                        onClick={toggleMusic}
                    >
                        {isMusicPlaying ? 'Stop Lofi Girl' : 'Play Lofi Girl'}
                    </button>
                    <button className="toolbar-btn theme-toggle" onClick={toggleTheme} title="Toggle Theme">
                        {theme === 'dark' ? '☀️' : '🌙'}
                    </button>
                </div>
            </div>

            {/* Mood indicator bar */}
            <div className="mood-bar">
                <div
                    className="mood-accent-line"
                    style={{ background: `linear-gradient(90deg, ${currentMood.color}, ${currentMood.color}88, ${currentMood.color})` }}
                />
                {isMusicPlaying && (
                    <div className="mood-info">
                        <span className="mood-emoji">{currentMood.emoji}</span>
                        <span className="mood-label" style={{ color: currentMood.color }}>
                            {currentMood.label}
                        </span>
                        <span className="mood-description">— {currentMood.description}</span>
                        <button
                            className={`mood-lock-btn ${lockedMood ? 'locked' : ''}`}
                            onClick={toggleMoodLock}
                            title={lockedMood ? 'Unlock mood (auto-adapt)' : 'Lock current mood'}
                        >
                            {lockedMood ? '🔒' : '🔓'}
                        </button>
                    </div>
                )}
            </div>

            {/* Editor */}
            <div className="editor-container">
                <textarea
                    ref={textareaRef}
                    className="editor"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Start typing... the music will follow your rhythm 🎵"
                    spellCheck={false}
                    autoFocus
                />

                {/* YouTube Embed */}
                {isMusicPlaying && (
                    <div className="youtube-embed">
                        <iframe
                            key={currentMood.youtubeId}
                            width="320"
                            height="180"
                            src={youtubeEmbedUrl}
                            title={currentMood.label}
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                        />
                    </div>
                )}
            </div>

            {/* Status Bar */}
            <div className="status-bar">
                <span>{wordCount} words</span>
                <span>{charCount} characters</span>
                {isMusicPlaying && (
                    <span className="status-music">
                        🎵 {currentMood.emoji} {currentMood.label}
                        {lockedMood ? ' (locked)' : ''}
                    </span>
                )}
                {isBpmPlaying && <span className="status-music">🥁 Metronome {bpm.toFixed(1)} BPM</span>}
            </div>

            {/* Notification */}
            {notification && (
                <div className="notification">
                    {notification}
                </div>
            )}
        </div>
    );
};

export default App;
