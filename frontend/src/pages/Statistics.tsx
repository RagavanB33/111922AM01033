import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { logger } from '../utils/logger';

interface Click {
  timestamp: string;
  referrer: string;
  location: string;
}

interface UrlStat {
  _id: string;
  shortUrl: string;
  originalUrl: string;
  createdAt: string;
  expiryDate: string;
  totalClicks: number;
  isActive: boolean;
}

export default function Statistics() {
  const [urls, setUrls] = useState<UrlStat[]>([]);
  const [selected, setSelected] = useState<UrlStat | null>(null);
  const [clicks, setClicks] = useState<Click[]>([]);

  useEffect(() => {
    fetchAll();
    logger.log('info', 'page', 'Statistics loaded');
  }, []);

  const fetchAll = async () => {
    try {
      const res = await axios.get<UrlStat[]>(
        `${import.meta.env.VITE_API_URL}/api/urls`
      );
      setUrls(res.data);
      logger.log('info', 'api', 'Fetched all URLs');
    } catch {
      logger.log('error', 'api', 'Failed to fetch URLs');
    }
  };

  const fetchDetails = async (shortcode: string) => {
    try {
      const res = await axios.get<{
        clicks: Click[];
      }>(`${import.meta.env.VITE_API_URL}/shorturls/${shortcode}`);
      setClicks(res.data.clicks);
      setSelected(urls.find((u) => u.shortUrl.endsWith(shortcode)) || null);
      logger.log('info', 'api', `Fetched details for ${shortcode}`);
    } catch {
      logger.log('error', 'api', `Failed details for ${shortcode}`);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">URL Statistics</h1>
      <table className="min-w-full bg-white rounded shadow overflow-hidden">
        <thead className="bg-gray-100">
          <tr>
            <th className="px-4 py-2">Short URL</th>
            <th className="px-4 py-2">Original URL</th>
            <th className="px-4 py-2">Created</th>
            <th className="px-4 py-2">Expires</th>
            <th className="px-4 py-2">Clicks</th>
            <th className="px-4 py-2">Status</th>
            <th className="px-4 py-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {urls.map((u) => {
            const shortcode = u.shortUrl.split('/').pop()!;
            return (
              <tr key={u._id} className="border-t">
                <td className="px-4 py-2">
                  <a
                    href={u.shortUrl}
                    target="_blank"
                    className="text-blue-600 underline"
                  >
                    {shortcode}
                  </a>
                </td>
                <td className="px-4 py-2 truncate max-w-xs">{u.originalUrl}</td>
                <td className="px-4 py-2">
                  {new Date(u.createdAt).toLocaleString()}
                </td>
                <td className="px-4 py-2">
                  {new Date(u.expiryDate).toLocaleString()}
                </td>
                <td className="px-4 py-2">{u.totalClicks}</td>
                <td className="px-4 py-2">
                  <span
                    className={`px-2 py-1 rounded text-sm ${
                      u.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {u.isActive ? 'Active' : 'Expired'}
                  </span>
                </td>
                <td className="px-4 py-2">
                  <button
                    className="text-blue-600 hover:underline"
                    onClick={() => fetchDetails(shortcode)}
                  >
                    View
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {selected && (
        <div className="mt-6 p-4 bg-white rounded shadow">
          <h2 className="text-xl font-medium mb-2">Click History for {selected.shortUrl}</h2>
          {clicks.length > 0 ? (
            <ul className="space-y-2 max-h-64 overflow-auto">
              {clicks.map((c, i) => (
                <li key={i} className="border-b pb-2">
                  <p className="text-sm">
                    {new Date(c.timestamp).toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-600">
                    Referrer: {c.referrer}, Location: {c.location}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-600">No clicks recorded.</p>
          )}
        </div>
      )}
    </div>
  );
}
