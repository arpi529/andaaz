import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { requestSpeechAudio } from '../lib/tts';

export default function AudioNote({ report, language }) {
  const { t } = useLanguage();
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
  }, [report, language]);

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
    setStatus('audioPreparing');
    try {
      const blob = await requestSpeechAudio(report, language, controller.signal);
      if (controller.signal.aborted) return;
      audioUrl.current = URL.createObjectURL(blob);
      audio.current.src = audioUrl.current;
      setReady(true);
      await playAudio(true);
    } catch (failure) {
      if (failure.name !== 'AbortError') {
        setError('audioGenerateError');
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
        setError('audioReady');
      } else {
        setError('audioPlayError');
      }
    }
  };

  const pause = () => {
    if (!audio.current || audio.current.paused) return;
    audio.current.pause();
    setStatus('audioPaused');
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
      <h2 id="audio-title">{t.audioTitle}</h2>
      <p className="audio-subtitle">{t.audioDescription}</p>
      <div className="button-row">
        <button type="button" onClick={play} className="secondary-button" disabled={loading}>{t.play}</button>
        <button type="button" onClick={pause} className="secondary-button">{t.pause}</button>
        <button type="button" onClick={stop} className="secondary-button">{t.stop}</button>
      </div>
      {status && <p role="status">{t[status]}</p>}
      {error && <p className="error" role="alert">{t[error]}</p>}
      <audio
        ref={audio}
        preload="none"
        aria-hidden="true"
        onPlay={() => setStatus('audioPlaying')}
        onEnded={() => setStatus('')}
        onError={() => setError('audioPlayError')}
      />
    </section>
  );
}
