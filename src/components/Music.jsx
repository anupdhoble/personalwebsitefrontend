import React, { useCallback, useEffect, useRef, useState } from 'react';
import '../styles/music.css';

// The playlist. Each entry is a YouTube video ID (the part after "watch?v=").
// Titles show from YouTube once a song loads; the names here are only a fallback.
// Songs whose owner blocks embedding are skipped automatically.
const TRACKS = [
    { id: 'bM7SZ5SBzyY', title: 'Fade', artist: 'Alan Walker' },
    { id: 'K4DyBUG242c', title: 'On & On', artist: 'Cartoon ft. Daniel Levi' },
    { id: '3nQNiWdeH2Q', title: 'Heroes Tonight', artist: 'Janji ft. Johnning' },
    { id: 'TW9d8vYrVFQ', title: 'Sky High', artist: 'Elektronomia' },
    { id: 'jK2aIUmmdP4', title: 'My Heart', artist: 'Different Heaven & EH!DE' },
    { id: 'AOeY-nDp7hI', title: 'Spectre', artist: 'Alan Walker' },
    { id: 'EP625xQIGzs', title: 'Hope', artist: 'Tobu' },
];

const thumb = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
const fmt = (s) => {
    if (!s || !isFinite(s)) return '0:00';
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60).toString().padStart(2, '0');
    return `${m}:${sec}`;
};

let apiPromise;
function loadYouTubeApi() {
    if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
    if (!apiPromise) {
        apiPromise = new Promise((resolve) => {
            const previous = window.onYouTubeIframeAPIReady;
            window.onYouTubeIframeAPIReady = () => {
                if (previous) previous();
                resolve(window.YT);
            };
            const tag = document.createElement('script');
            tag.src = 'https://www.youtube.com/iframe_api';
            document.body.appendChild(tag);
        });
    }
    return apiPromise;
}

export default function Music() {
    const playerRef = useRef(null);
    const hostRef = useRef(null);
    const [ready, setReady] = useState(false);
    const [index, setIndex] = useState(0);
    const [playing, setPlaying] = useState(false);
    const [buffering, setBuffering] = useState(false);
    const [time, setTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(70);
    const [muted, setMuted] = useState(false);
    const [shuffle, setShuffle] = useState(false);
    const [repeat, setRepeat] = useState(false);
    const [titles, setTitles] = useState({});
    const [skipped, setSkipped] = useState({});
    const stateRef = useRef({ index: 0, shuffle: false, repeat: false });
    stateRef.current = { index, shuffle, repeat };

    const nextIndex = useCallback((from, dir = 1) => {
        const { shuffle: sh } = stateRef.current;
        if (sh && TRACKS.length > 1) {
            let n = from;
            while (n === from) n = Math.floor(Math.random() * TRACKS.length);
            return n;
        }
        return (from + dir + TRACKS.length) % TRACKS.length;
    }, []);

    const playIndex = useCallback((i, autoplay = true) => {
        const p = playerRef.current;
        setIndex(i);
        setTime(0);
        setDuration(0);
        if (!p) return;
        if (autoplay) p.loadVideoById(TRACKS[i].id);
        else p.cueVideoById(TRACKS[i].id);
    }, []);

    useEffect(() => {
        let cancelled = false;
        loadYouTubeApi().then((YT) => {
            if (cancelled || !hostRef.current) return;
            playerRef.current = new YT.Player(hostRef.current, {
                height: '1',
                width: '1',
                videoId: TRACKS[0].id,
                playerVars: { controls: 0, disablekb: 1, playsinline: 1, rel: 0, modestbranding: 1 },
                events: {
                    onReady: (e) => {
                        e.target.setVolume(70);
                        setReady(true);
                    },
                    onStateChange: (e) => {
                        const S = YT.PlayerState;
                        setPlaying(e.data === S.PLAYING);
                        setBuffering(e.data === S.BUFFERING);
                        if (e.data === S.PLAYING || e.data === S.CUED) {
                            const data = e.target.getVideoData();
                            const id = data && data.video_id;
                            if (id && data.title) setTitles((t) => ({ ...t, [id]: { title: data.title, author: data.author } }));
                            setDuration(e.target.getDuration());
                        }
                        if (e.data === S.ENDED) {
                            const { index: i, repeat: r } = stateRef.current;
                            if (r) { e.target.seekTo(0); e.target.playVideo(); }
                            else playIndex(nextIndex(i));
                        }
                    },
                    onError: () => {
                        // Embedding blocked or video removed: skip to the next song.
                        const { index: i } = stateRef.current;
                        setSkipped((s) => ({ ...s, [TRACKS[i].id]: true }));
                        playIndex(nextIndex(i));
                    },
                },
            });
        });
        return () => {
            cancelled = true;
            if (playerRef.current && playerRef.current.destroy) playerRef.current.destroy();
            playerRef.current = null;
        };
    }, [nextIndex, playIndex]);

    useEffect(() => {
        if (!playing) return undefined;
        const t = setInterval(() => {
            const p = playerRef.current;
            if (p && p.getCurrentTime) {
                setTime(p.getCurrentTime());
                setDuration(p.getDuration());
            }
        }, 500);
        return () => clearInterval(t);
    }, [playing]);

    const toggle = () => {
        const p = playerRef.current;
        if (!p || !ready) return;
        if (playing) p.pauseVideo();
        else p.playVideo();
    };
    const seek = (e) => {
        const v = Number(e.target.value);
        setTime(v);
        if (playerRef.current) playerRef.current.seekTo(v, true);
    };
    const changeVolume = (e) => {
        const v = Number(e.target.value);
        setVolume(v);
        setMuted(v === 0);
        const p = playerRef.current;
        if (p) { p.setVolume(v); if (v > 0) p.unMute(); }
    };
    const toggleMute = () => {
        const p = playerRef.current;
        if (!p) return;
        if (muted) { p.unMute(); setMuted(false); } else { p.mute(); setMuted(true); }
    };
    const prev = () => {
        const p = playerRef.current;
        if (p && p.getCurrentTime && p.getCurrentTime() > 3) { p.seekTo(0, true); return; }
        playIndex(nextIndex(index, -1));
    };

    const track = TRACKS[index];
    const info = titles[track.id];
    const title = info ? info.title : track.title;
    const artist = info && !titles[track.id].title.toLowerCase().includes(track.artist.toLowerCase()) ? info.author : track.artist;

    return (
        <div className="scrapbook footercorrect">
            <div ref={hostRef} className="yt-hidden" aria-hidden="true" />
            <h1 className="sb-heading">my mixtape <span>♪</span></h1>
            <div className="sb-page">
                <div className="sb-player">
                    <div className={`sb-polaroid ${playing ? 'spin-tilt' : ''}`}>
                        <span className="tape tape-left" />
                        <span className="tape tape-right" />
                        <img src={thumb(track.id)} alt="" />
                        <div className="sb-caption">{playing ? 'now playing' : buffering ? 'loading…' : 'press play'}</div>
                    </div>

                    <div className="sb-info">
                        <div className="sb-title" title={title}>{title}</div>
                        <div className="sb-artist">{artist}</div>
                    </div>

                    <div className="sb-progress">
                        <span>{fmt(time)}</span>
                        <input type="range" min="0" max={duration || 0} step="1" value={Math.min(time, duration || 0)} onChange={seek} aria-label="Seek" disabled={!duration} />
                        <span>{fmt(duration)}</span>
                    </div>

                    <div className="sb-controls">
                        <button className={`sb-small ${shuffle ? 'on' : ''}`} onClick={() => setShuffle(!shuffle)} aria-label="Shuffle" title="Shuffle"><i className="fa-solid fa-shuffle" /></button>
                        <button className="sb-btn" onClick={prev} aria-label="Previous" disabled={!ready}><i className="fa-solid fa-backward-step" /></button>
                        <button className="sb-btn sb-play" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'} disabled={!ready}>
                            <i className={`fa-solid ${playing ? 'fa-pause' : 'fa-play'}`} />
                        </button>
                        <button className="sb-btn" onClick={() => playIndex(nextIndex(index))} aria-label="Next" disabled={!ready}><i className="fa-solid fa-forward-step" /></button>
                        <button className={`sb-small ${repeat ? 'on' : ''}`} onClick={() => setRepeat(!repeat)} aria-label="Repeat" title="Repeat song"><i className="fa-solid fa-repeat" /></button>
                    </div>

                    <div className="sb-volume">
                        <button className="sb-small" onClick={toggleMute} aria-label={muted ? 'Unmute' : 'Mute'}>
                            <i className={`fa-solid ${muted || volume === 0 ? 'fa-volume-xmark' : 'fa-volume-high'}`} />
                        </button>
                        <input type="range" min="0" max="100" value={muted ? 0 : volume} onChange={changeVolume} aria-label="Volume" />
                    </div>
                    {!ready && <div className="sb-note">tuning the player…</div>}
                </div>

                <div className="sb-list">
                    <span className="tape tape-top" />
                    <h2>track list</h2>
                    <ol>
                        {TRACKS.map((t, i) => {
                            const name = titles[t.id] ? titles[t.id].title : `${t.title} · ${t.artist}`;
                            return (
                                <li key={t.id} className={`${i === index ? 'active' : ''} ${skipped[t.id] ? 'skipped' : ''}`}>
                                    <button onClick={() => playIndex(i)} disabled={!ready}>
                                        <img src={`https://i.ytimg.com/vi/${t.id}/default.jpg`} alt="" />
                                        <span>{name}</span>
                                        {i === index && playing && <i className="fa-solid fa-music sb-eq" />}
                                    </button>
                                </li>
                            );
                        })}
                    </ol>
                    <div className="sb-credit">songs stream from YouTube</div>
                </div>
            </div>
        </div>
    );
}
