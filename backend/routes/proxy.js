import { Router } from 'express';
import axios from 'axios';

const router = Router();

function measureSizeBytes(data) {
  if (data === null || data === undefined) {
    return 0;
  }

  if (typeof data === 'string') {
    return Buffer.byteLength(data, 'utf8');
  }

  return Buffer.byteLength(JSON.stringify(data), 'utf8');
}

router.post('/', async (req, res) => {
  const startedAt = Date.now();
  const { method = 'GET', url, headers = {}, body } = req.body ?? {};

  if (!url) {
    return res.status(400).json({
      status: 400,
      statusText: 'Bad Request',
      headers: {},
      data: { message: 'A target url is required.' },
      timeMs: 0,
      sizeBytes: 0,
    });
  }

  try {
    const axiosResponse = await axios.request({
      method,
      url,
      headers,
      data: body,
    });

    const timeMs = Date.now() - startedAt;
    const sizeBytes = measureSizeBytes(axiosResponse.data);

    return res.json({
      status: axiosResponse.status,
      statusText: axiosResponse.statusText,
      headers: axiosResponse.headers,
      data: axiosResponse.data,
      timeMs,
      sizeBytes,
    });
  } catch (error) {
    const timeMs = Date.now() - startedAt;
    const errorResponse = error.response;
    const status = errorResponse?.status ?? 502;
    const statusText = errorResponse?.statusText ?? 'Bad Gateway';
    const data = errorResponse?.data ?? {
      message: error.message || 'Unable to reach the target API.',
    };

    return res.status(200).json({
      status,
      statusText,
      headers: errorResponse?.headers ?? {},
      data,
      timeMs,
      sizeBytes: measureSizeBytes(data),
    });
  }
});

export default router;
