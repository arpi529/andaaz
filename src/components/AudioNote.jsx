import { useEffect, useRef, useState } from 'react';
import { TEXT } from '../constants';
import { requestHindiAudio } from '../lib/tts';

export default function AudioNote({ report }) {
  const audio = useRef(null);
  const audioUrl = useRef('');
  const request = useRef(null);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    setReady(false);
    setError('');
    setStatus('');
    return () => {
      request.current?.abort();
      request.current = null;
      audio.current?.pause();
      if (audioUrl.current) URL.revokeObjectURL(audioUrl.current);
      audioUrl.current = '';
    };
  }, [report]);

  const play = async () => {
    if (loading || !audio.current) return;
    setError('');
    if (!ready) {
      await generateAndPlay();
      return;
    }
    await playAudio();
  };

  const generateAndPlay = async () => {
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setStatus(TEXT.audioPreparing);
    try {
      const blob = await requestHindiAudio(report, controller.signal);
      if (controller.signal.aborted) return;
      audioUrl.current = URL.createObjectURL(blob);
      audio.current.src = audioUrl.current;
      setReady(true);
      await playAudio(true);
    } catch (failure) {
      if (failure.name !== 'AbortError') {
        setError(TEXT.audioGenerateError);
      }
    } finally {
      if (request.current === controller) {
        request.current = null;
        setLoading(false);
        if (audio.current?.paused) setStatus('');
      }
    }
  };

  const playAudio = async (generated = false) => {
    try {
      if (audio.current.ended) audio.current.currentTime = 0;
      await audio.current.play();
    } catch (failure) {
      if (generated && failure.name === 'NotAllowedError') {
        setError(TEXT.audioReady);
      } else {
        setError(TEXT.audioPlayError);
      }
    }
  };

  const pause = () => {
    if (!audio.current || audio.current.paused) return;
    audio.current.pause();
    setStatus(TEXT.audioPaused);
  };

  const stop = () => {
    request.current?.abort();
    request.current = null;
    setLoading(false);
    audio.current?.pause();
    if (audio.current) audio.current.currentTime = 0;
    setStatus('');
  };

  return (
    <section className="audio-section" aria-labelledby="audio-title">
      <h2 id="audio-title">{TEXT.audioTitle}</h2>
      <p className="audio-subtitle">{TEXT.audioDescription}</p>
      <div className="button-row">
        <button type="button" onClick={play} className="secondary-button" disabled={loading}>{TEXT.play}</button>
        <button type="button" onClick={pause} className="secondary-button">{TEXT.pause}</button>
        <button type="button" onClick={stop} className="secondary-button">{TEXT.stop}</button>
      </div>
      {status && <p role="status">{status}</p>}
      {error && <p className="error" role="alert">{error}</p>}
      <audio
        ref={audio}
        preload="none"
        aria-hidden="true"
        onPlay={() => setStatus(TEXT.audioPlaying)}
        onEnded={() => setStatus('')}
        onError={() => setError(TEXT.audioPlayError)}
      />
    </section>
  );
}
