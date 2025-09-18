import { Request, Response } from 'express';
import { nanoid } from 'nanoid';
import Url from '../models/Url';
import Logger from '../../../logging-middleware/logger';

const logger = new Logger(process.env.AUTH_TOKEN!);

// Helper to validate full URLs
const isValidHttpUrl = (url: string): boolean => {
  try {
    const parsed = new URL(url);
    return /^https?:$/.test(parsed.protocol);
  } catch {
    return false;
  }
};

// POST   /shorturls
export const createShortUrl = async (req: Request, res: Response) => {
  try {
    const { url, validity, shortcode } = req.body;
    const userID = (req as any).userID;

    if (!url) {
      return res.status(400).json({ message: 'URL is required' });
    }
    if (!isValidHttpUrl(url)) {
      return res.status(400).json({ message: 'Invalid URL format' });
    }
    if (!userID) {
      return res.status(400).json({ message: 'UserID not found' });
    }

    // Check or generate shortcode
    let finalCode = shortcode;
    if (shortcode) {
      if (!/^[a-zA-Z0-9]+$/.test(shortcode) || shortcode.length > 20) {
        return res.status(400).json({ message: 'Invalid shortcode format' });
      }
      const exists = await Url.findOne({ shortCode: shortcode });
      if (exists) {
        return res.status(409).json({ message: 'Shortcode already exists' });
      }
    } else {
      do {
        finalCode = nanoid(8);
      } while (await Url.findOne({ shortCode: finalCode }));
    }

    const expireMin = typeof validity === 'number' && validity > 0 ? validity : 30;
    const expiryDate = new Date(Date.now() + expireMin * 60 * 1000);
    const shortUrl = `${req.protocol}://${req.get('host')}/${finalCode}`;

    const newUrl = new Url({
      originalUrl: url,
      shortCode: finalCode,
      shortUrl,
      expiryDate,
      userId: userID
    });

    await newUrl.save();
    await logger.log('backend', 'info', 'controller', `Created short URL: ${finalCode}`);

    return res.status(201).json({
      shortLink: shortUrl,
      expiry: expiryDate.toISOString()
    });
  } catch (error: any) {
    console.error('❌ Error in createShortUrl:', error);
    await logger.log('backend', 'error', 'controller', `createShortUrl failed: ${error.message}`);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};

// GET    /shorturls/:shortcode
export const getUrlStats = async (req: Request, res: Response) => {
  try {
    const { shortcode } = req.params;
    const urlDoc = await Url.findOne({ shortCode: shortcode });
    if (!urlDoc) {
      return res.status(404).json({ message: 'Short URL not found' });
    }

    const isExpired = new Date() > urlDoc.expiryDate;
    const stats = {
      shortCode: urlDoc.shortCode,
      originalUrl: urlDoc.originalUrl,
      shortUrl: urlDoc.shortUrl,
      totalClicks: urlDoc.totalClicks,
      createdAt: urlDoc.createdAt,
      expiryDate: urlDoc.expiryDate,
      isActive: urlDoc.isActive && !isExpired,
      clicks: urlDoc.clicks.map(c => ({
        timestamp: c.timestamp,
        referrer: c.referrer || 'Direct',
        location: c.location || 'Unknown',
        ipAddress: c.ipAddress
      }))
    };

    await logger.log('backend', 'info', 'controller', `Fetched stats for: ${shortcode}`);
    return res.json(stats);
  } catch (error: any) {
    console.error('❌ Error in getUrlStats:', error);
    await logger.log('backend', 'error', 'controller', `getUrlStats failed: ${error.message}`);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};

// GET    /:shortcode
export const redirectToOriginal = async (req: Request, res: Response) => {
  try {
    const { shortcode } = req.params;
    const urlDoc = await Url.findOne({ shortCode: shortcode });
    if (!urlDoc) {
      return res.status(404).json({ message: 'Short URL not found' });
    }
    if (new Date() > urlDoc.expiryDate) {
      return res.status(410).json({ message: 'Short URL has expired' });
    }

    // Track click
    const clickData = {
      timestamp: new Date(),
      referrer: req.get('Referer') || 'Direct',
      location: 'Unknown',
      ipAddress: req.ip
    };
    await Url.findByIdAndUpdate(urlDoc._id, {
      $push: { clicks: clickData },
      $inc: { totalClicks: 1 }
    });

    await logger.log('backend', 'info', 'controller', `Redirecting: ${shortcode}`);
    return res.redirect(urlDoc.originalUrl);
  } catch (error: any) {
    console.error('❌ Error in redirectToOriginal:', error);
    await logger.log('backend', 'error', 'controller', `redirectToOriginal failed: ${error.message}`);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};

// GET    /api/urls
export const getAllUrls = async (_req: Request, res: Response) => {
  try {
    const urls = await Url.find()
      .sort({ createdAt: -1 })
      .limit(100)
      .select('-clicks');

    const now = new Date();
    const sanitized = urls.map(u => ({
      _id: u._id,
      originalUrl: u.originalUrl,
      shortCode: u.shortCode,
      shortUrl: u.shortUrl,
      createdAt: u.createdAt,
      expiryDate: u.expiryDate,
      totalClicks: u.totalClicks,
      isActive: u.isActive && now <= u.expiryDate
    }));

    await logger.log('backend', 'info', 'controller', 'Fetched all URLs');
    return res.json(sanitized);
  } catch (error: any) {
    console.error('❌ Error in getAllUrls:', error);
    await logger.log('backend', 'error', 'controller', `getAllUrls failed: ${error.message}`);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};
