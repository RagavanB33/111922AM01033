import mongoose from "mongoose";
import UrlShort_DB from "../mongodb/DBConnection";

const ClickSchema = new mongoose.Schema({
  timestamp: {
    type: Date,
    default: Date.now,
  },
  referrer: String,
  location: String,
  ipAddress: String,
}, { _id: false });

const UrlSchema = new mongoose.Schema({
  originalUrl: {
    type: String,
    required: true,
    trim: true,
    validate: {
      validator: (v: string) => /^https?:\/\/.+/.test(v),
      message: "Invalid URL format",
    },
  },

  shortCode: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },

  shortUrl: {
    type: String,
    required: true,
  },

  expiryDate: {
    type: Date,
    required: true,
    index: true,
  },

  clicks: {
    type: [ClickSchema],
    default: [],
  },

  totalClicks: {
    type: Number,
    default: 0,
  },

  isActive: {
    type: Boolean,
    default: true,
  },
}, { timestamps: true });

// TTL index to auto-remove expired URLs (expiryDate)
UrlSchema.index({ expiryDate: 1 }, { expireAfterSeconds: 0 });

const Url = UrlShort_DB.model("Urls", UrlSchema);

export default Url;
