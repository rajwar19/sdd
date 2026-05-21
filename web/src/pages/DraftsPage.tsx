import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ApiError,
  listAnnouncements,
  listTemplates,
  type Announcement,
  type TemplateMetadata
} from '../api/client';

export default function DraftsPage() {
  const navigate = useNavigate();
  const [drafts, setDrafts] = useState<Announcement[] | null>(null);
  const [templates, setTemplates] = useState<TemplateMetadata[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([listAnnouncements('Draft'), listTemplates()])
      .then(([d, t]) => {
        if (cancelled) return;
        setDrafts(d);
        setTemplates(t);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof ApiError ? err.message : 'Failed to load drafts.');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function templateName(id: string) {
    return templates.find((t) => t.id === id)?.name ?? id;
  }

  return (
    <section className="p-8" aria-labelledby="drafts-heading">
      <div className="mb-6 flex items-center justify-between">
        <h1 id="drafts-heading" className="text-2xl font-semibold">
          Drafts
        </h1>
        <button
          type="button"
          onClick={() => navigate('/announcements/new')}
          className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          Create Template
        </button>
      </div>

      {error ? (
        <p role="alert" className="mb-4 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      {!drafts && !error ? (
        <p role="status" aria-live="polite" className="text-sm text-neutral-600">
          Loading…
        </p>
      ) : null}

      {drafts && drafts.length === 0 ? (
        <p className="text-sm text-neutral-600">No Drafts yet.</p>
      ) : null}

      {drafts && drafts.length > 0 ? (
        <ul className="divide-y divide-neutral-200 rounded border border-neutral-200 bg-white">
          {drafts.map((d) => (
            <li key={d.id} className="flex items-center justify-between p-4">
              <div>
                <Link
                  to={`/announcements/${d.id}`}
                  className="font-medium text-blue-700 underline"
                >
                  {templateName(d.templateId)}
                </Link>
                <div className="text-xs text-neutral-500">
                  <span className="font-mono">{d.id}</span> · created{' '}
                  {new Date(d.createdAt).toLocaleString()}
                </div>
              </div>
              <span className="rounded bg-neutral-200 px-2 py-0.5 text-xs text-neutral-700">
                {d.state}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
