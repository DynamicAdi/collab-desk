'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, CircleAlert, ExternalLink, LoaderCircle } from 'lucide-react';
import { callApi } from '@/components/Form';
import { normalizeUsername } from '@/lib/username';

type Availability = { state: 'idle' | 'checking' | 'available' | 'unavailable'; message: string };

export function PublicUsernameSettings({
  currentUsername,
  sameAsInstagramUsername,
  instagramUsername,
  publicBaseUrl,
}: {
  currentUsername: string;
  sameAsInstagramUsername: boolean;
  instagramUsername: string;
  publicBaseUrl: string;
}) {
  const router = useRouter();
  const [username, setUsername] = useState(normalizeUsername(currentUsername || (sameAsInstagramUsername ? instagramUsername : '')));
  const [sameAsInstagram, setSameAsInstagram] = useState(sameAsInstagramUsername);
  const [availability, setAvailability] = useState<Availability>({ state: 'idle', message: '' });
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    if (!username) {
      setAvailability({ state: 'idle', message: '' });
      return;
    }

    const controller = new AbortController();
    setAvailability({ state: 'checking', message: 'Checking availability…' });
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/account/username?username=${encodeURIComponent(username)}`, { signal: controller.signal });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Could not check username availability.');
        setAvailability({
          state: result.available ? 'available' : 'unavailable',
          message: result.message,
        });
      } catch (error) {
        if (controller.signal.aborted) return;
        setAvailability({
          state: 'unavailable',
          message: error instanceof Error ? error.message : 'Could not check username availability.',
        });
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [username]);

  async function saveUsername(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setSaveMessage('');
    setSaveError('');
    const result = await callApi('/api/account/username', 'PATCH', {
      username,
      sameAsInstagramUsername: sameAsInstagram,
    });
    setSaving(false);
    if (result.error) {
      setSaveError(result.error);
      return;
    }
    setSaveMessage(result.message || 'Public username saved.');
    router.refresh();
  }

  const previewUrl = username ? `${publicBaseUrl.replace(/\/$/, '')}/${encodeURIComponent(username)}` : '';
  const publicHost = new URL(publicBaseUrl).host;
  const StatusIcon = availability.state === 'checking' ? LoaderCircle : availability.state === 'available' ? Check : CircleAlert;

  return (
    <section className="box">
      <h2>Public profile URL</h2>
      <p className="small muted" style={{ marginBottom: 14 }}>
        Choose the address brands can use to view your creator profile.
      </p>
      <form className="stackg" onSubmit={saveUsername} aria-busy={saving}>
        <label className="f">
          Username
          <div className="username-input">
            <span aria-hidden="true">@</span>
            <input
              aria-describedby="username-help username-status"
              autoCapitalize="none"
              autoComplete="username"
              autoCorrect="off"
              disabled={sameAsInstagram || saving}
              maxLength={30}
              onChange={event => {
                setUsername(normalizeUsername(event.currentTarget.value));
                setSaveMessage('');
                setSaveError('');
              }}
              placeholder="yourname"
              spellCheck={false}
              value={username}
            />
          </div>
        </label>
        <label className="chk">
          <input
            checked={sameAsInstagram}
            disabled={saving}
            onChange={event => {
              const checked = event.currentTarget.checked;
              setSameAsInstagram(checked);
              if (checked) setUsername(normalizeUsername(instagramUsername));
              setSaveMessage('');
              setSaveError('');
            }}
            type="checkbox"
          />
          Same as my Instagram username
        </label>
        <p id="username-help" className="small muted">
          Use 3–30 letters, numbers, periods, or underscores. Your public link will be {publicHost}/yourname.
        </p>
        <p
          id="username-status"
          className={`username-status ${availability.state === 'available' ? 'is-available' : availability.state === 'unavailable' ? 'is-unavailable' : ''}`}
          aria-live="polite"
        >
          {availability.message && <><StatusIcon size={15} aria-hidden="true" />{availability.message}</>}
        </p>
        {previewUrl && availability.state === 'available' && (
          <a className="public-url-preview" href={previewUrl} rel="noreferrer" target="_blank">
            {previewUrl}<ExternalLink size={14} aria-hidden="true" />
          </a>
        )}
        {saveError && <p className="msg err" role="alert">{saveError}</p>}
        {saveMessage && <p className="msg ok" role="status">{saveMessage}</p>}
        <div><button className="btn p" disabled={saving || availability.state !== 'available'}>{saving ? 'Saving…' : 'Save username'}</button></div>
      </form>
    </section>
  );
}
