import express from 'express';
import cors from 'cors';
// import cookieParser from 'cookie-parser';
import "dotenv/config";
import mongoose from 'mongoose';
import "./mongodb/DBConnection";
import UrlRoutes from "./routes/UrlRoutes"; // Import your URL shortener route handlers

mongoose.connect(process.env.MONGODB_URLSHORT_STRING as string);

const app = express();

app.use(express.json());
// app.use(cookieParser());
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true
}));

// API Routes for URL shortener
app.use("/api/urlshortener/v1", UrlRoutes);

app.use("/status", (req, res) => {
  res.status(200).json({ message: "URL Shortener Server is Running" });
});

const PORT = parseInt(process.env.PORT || '8080', 10);

app.listen(PORT, () => {
  console.log("URL Shortener Server is Running on Port:", PORT);
});
