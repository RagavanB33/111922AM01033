import mongoose from "mongoose";

const UrlShort_DB = mongoose.connection;

// Connection events
UrlShort_DB.on("connected", () => {
  console.log("✅ URL Shortener Database connected successfully");
});

UrlShort_DB.on("error", (err) => {
  console.error("❌ URL Shortener Database connection error:", err);
});

UrlShort_DB.on("disconnected", () => {
  console.warn("⚠️ URL Shortener Database disconnected");
});

export default UrlShort_DB;
