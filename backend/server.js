import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import proxyRouter from './routes/proxy.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/proxy', proxyRouter);

app.use((error, _req, res, _next) => {
  console.error('Unhandled server error:', error);
  res.status(500).json({
    status: 500,
    statusText: 'Internal Server Error',
    headers: {},
    data: { message: 'Unexpected server error' },
    timeMs: 0,
    sizeBytes: 0,
  });
});

app.listen(port, () => {
  console.log(`Postman Lite backend running on port ${port}`);
});
