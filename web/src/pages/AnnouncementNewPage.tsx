import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ApiError,
  createAnnouncement,
  listTemplates,
  type TemplateMetadata
} from '../api/client';

export default function AnnouncementNewPage() {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState<TemplateMetadata[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [pickError, setPickError] = useState<string | null>(null);
  const [pickingId, setPickingId] = useState<string | null>(null);

  useEffect(() => {
    listTemplates()
      .then(setTemplates)
      .catch((err) => {
        setLoadError(err instanceof ApiError ? err.message : 'Failed to load templates.');
      });
  }, []);

  async function handlePick(templateId: string) {
    setPickError(null);
    setPickingId(templateId);
    try {
      const draft = await createAnnouncement(templateId);
      navigate(`/announcements/${draft.id}`);
    } catch (err) {
      setPickError(err instanceof ApiError ? err.message : 'Failed to create draft.');
    } finally {
      setPickingId(null);
    }
  }

  return (
    <section className="p-8" aria-labelledby="new-heading">
      <h1 id="new-heading" className="mb-6 text-2xl font-semibold">
        Create Template
      </h1>
      <p className="mb-6 text-sm text-neutral-600">Pick a template to start a Draft.</p>

      {loadError ? (
        <p role="alert" className="mb-4 text-sm text-red-700">
          {loadError}
        </p>
      ) : null}
      {pickError ? (
        <p role="alert" className="mb-4 text-sm text-red-700">
          {pickError}
        </p>
      ) : null}

      {templates === null && !loadError ? (
        <p role="status" aria-live="polite" className="text-sm text-neutral-600">
          Loading templates…
        </p>
      ) : null}

      {templates && templates.length === 0 ? (
        <p className="text-sm text-neutral-600">No templates available.</p>
      ) : null}

      {templates && templates.length > 0 ? (
        <ul className="grid grid-cols-2 gap-4">
          {templates.map((t) => (
            <li
              key={t.id}
              className="rounded border border-neutral-300 bg-white p-4 shadow-sm"
            >
              <div className="mb-1 flex items-baseline justify-between">
                <h2 className="text-lg font-medium">{t.name}</h2>
                <span className="text-xs text-neutral-500">{t.version}</span>
              </div>
              <p className="mb-4 text-sm text-neutral-600">{t.description}</p>
              <button
                type="button"
                onClick={() => void handlePick(t.id)}
                disabled={pickingId !== null}
                className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-neutral-300"
              >
                {pickingId === t.id ? 'Creating…' : 'Use this template'}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
