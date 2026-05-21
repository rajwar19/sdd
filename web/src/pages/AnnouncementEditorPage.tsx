import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ApiError, getAnnouncement, listTemplates, type Announcement, type TemplateMetadata } from '../api/client';

export default function AnnouncementEditorPage() {
  const { id } = useParams<{ id: string }>();
  const [draft, setDraft] = useState<Announcement | null>(null);
  const [templateName, setTemplateName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    Promise.all([getAnnouncement(id), listTemplates()])
      .then(([a, templates]: [Announcement, TemplateMetadata[]]) => {
        if (cancelled) return;
        setDraft(a);
        setTemplateName(templates.find((t) => t.id === a.templateId)?.name ?? a.templateId);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof ApiError ? err.message : 'Failed to load draft.');
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <section className="p-8" aria-labelledby="editor-heading">
      <h1 id="editor-heading" className="mb-2 text-2xl font-semibold">
        Edit Draft
      </h1>
      <p className="mb-6 text-sm text-neutral-600">
        <Link to="/drafts" className="text-blue-700 underline">
          ← Back to Drafts
        </Link>
      </p>

      {error ? (
        <p role="alert" className="mb-4 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      {!draft && !error ? (
        <p role="status" aria-live="polite" className="text-sm text-neutral-600">
          Loading…
        </p>
      ) : null}

      {draft ? (
        <dl className="grid grid-cols-[8rem_1fr] gap-y-2 text-sm">
          <dt className="text-neutral-500">Draft ID</dt>
          <dd className="font-mono">{draft.id}</dd>
          <dt className="text-neutral-500">Template</dt>
          <dd>
            {templateName} <span className="text-neutral-500">({draft.templateVersion})</span>
          </dd>
          <dt className="text-neutral-500">State</dt>
          <dd>{draft.state}</dd>
          <dt className="text-neutral-500">Created by</dt>
          <dd>{draft.createdBy}</dd>
        </dl>
      ) : null}

      {draft ? (
        <p className="mt-8 text-sm text-neutral-500">Editor coming soon.</p>
      ) : null}
    </section>
  );
}
