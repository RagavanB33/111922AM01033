import React, { useState } from 'react';
import axios from 'axios';
import { logger } from '../utils/logger';

interface UrlEntry {
  originalUrl: string;
  validity: number;
  customShortcode: string;
  result?: { shortLink: string; expiry: string };
  error?: string;
}

export default function URLShortener() {
  const [entries, setEntries] = useState<UrlEntry[]>([
    { originalUrl: '', validity: 30, customShortcode: '' }
  ]);

  const addEntry = () => {
    if (entries.length < 5) {
      setEntries([...entries, { originalUrl: '', validity: 30, customShortcode: '' }]);
      logger.log('info', 'component', 'Added URL field');
    }
  };

  const removeEntry = (idx: number) => {
    if (entries.length > 1) {
      setEntries(entries.filter((_, i) => i !== idx));
      logger.log('info', 'component', 'Removed URL field');
    }
  };

  const updateEntry = (
    idx: number,
    field: keyof UrlEntry,
    value: string | number
  ) => {
    const newEntries = [...entries];
    (newEntries[idx] as any)[field] = value;
    delete newEntries[idx].result;
    delete newEntries[idx].error;
    setEntries(newEntries);
  };

  const validate = (e: UrlEntry) => {
    if (!e.originalUrl.trim()) return 'URL is required';
    if (!/^https?:\/\/.+/.test(e.originalUrl)) return 'Invalid URL format';
    if (e.validity <= 0) return 'Validity must be positive';
    if (e.customShortcode && !/^[a-zA-Z0-9]+$/.test(e.customShortcode))
      return 'Shortcode must be alphanumeric';
    return null;
  };

  const shorten = async (idx: number) => {
    const entry = entries[idx];
    const error = validate(entry);
    if (error) {
      updateEntry(idx, 'error', error);
      logger.log('warn', 'component', `Validation failed: ${error}`);
      return;
    }

    try {
      const payload: any = {
        url: entry.originalUrl,
        validity: entry.validity
      };
      if (entry.customShortcode) payload.shortcode = entry.customShortcode;

      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/shorturls`,
        payload
      );
      updateEntry(idx, 'result', res.data);
      logger.log('info', 'api', 'URL shortened');
    } catch (err) {
      const msg =
        (err as any).response?.data?.error || 'Shortening failed';
      updateEntry(idx, 'error', msg);
      logger.log('error', 'api', `Shortening error: ${msg}`);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Shorten URLs</h1>
      {entries.map((e, i) => (
        <div key={i} className="p-4 bg-white rounded shadow space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input
              type="text"
              placeholder="https://example.com"
              className="col-span-1 md:col-span-2 p-2 border rounded"
              value={e.originalUrl}
              onChange={(v) => updateEntry(i, 'originalUrl', v.target.value)}
            />
            <input
              type="number"
              min={1}
              className="p-2 border rounded"
              value={e.validity}
              onChange={(v) => updateEntry(i, 'validity', Number(v.target.value))}
            />
            <input
              type="text"
              placeholder="Custom shortcode (opt.)"
              className="p-2 border rounded"
              value={e.customShortcode}
              onChange={(v) =>
                updateEntry(i, 'customShortcode', v.target.value)
              }
            />
            <button
              className="bg-blue-600 text-white px-4 py-2 rounded"
              onClick={() => shorten(i)}
            >
              Shorten
            </button>
          </div>
          {entries[i].error && (
            <p className="text-red-600">{entries[i].error}</p>
          )}
          {entries[i].result && (
            <div className="bg-green-100 p-3 rounded flex justify-between items-center">
              <div>
                <p className="font-medium">Short URL:</p>
                <a
                  href={entries[i].result!.shortLink}
                  target="_blank"
                  className="text-blue-700 underline"
                >
                  {entries[i].result!.shortLink}
                </a>
                <p className="text-sm text-gray-600">
                  Expires at:{' '}
                  {new Date(entries[i].result!.expiry).toLocaleString()}
                </p>
              </div>
              <button
                className="text-gray-500 hover:text-gray-700"
                onClick={() =>
                  navigator.clipboard.writeText(entries[i].result!.shortLink)
                }
              >
                Copy
              </button>
            </div>
          )}
          <div className="flex space-x-2">
            {i === entries.length - 1 && entries.length < 5 && (
              <button
                className="text-green-600"
                onClick={addEntry}
              >
                + Add
              </button>
            )}
            {entries.length > 1 && (
              <button
                className="text-red-600"
                onClick={() => removeEntry(i)}
              >
                – Remove
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
