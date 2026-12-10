import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  fetchOrGetProductColorImages,
  getConfiguredImageProvider,
  getProductsStorageDir,
} from './server/imageFetcher.ts';
import { PRODUCTS } from './src/data/products.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Serve persisted dynamically fetched product images directly from public/products/
  app.use('/products', express.static(getProductsStorageDir()));

  // Check image-fetching provider configuration status (without exposing keys)
  app.get('/api/images/provider-status', (_req, res) => {
    const status = getConfiguredImageProvider();
    res.json({
      configured: status.configured,
      provider: status.provider,
      requiredConfig: status.requiredConfig,
    });
  });

  // Search, verify, cache, and store product color variant images
  app.get('/api/products/:productId/images', async (req, res) => {
    const productId = String(req.params.productId || '').trim();
    const color = String(req.query.color || '').trim();

    if (!productId || !color) {
      res.status(400).json({
        status: 'error',
        configured: getConfiguredImageProvider().configured,
        cached: false,
        productId,
        color,
        images: [],
        message: 'Both productId path param and color query param are required.',
      });
      return;
    }

    const catalogMatch = PRODUCTS.find((p) => p.id === productId);
    const productName =
      catalogMatch?.name ??
      (typeof req.query.name === 'string' && req.query.name.trim()
        ? req.query.name.trim()
        : productId);
    const brand =
      catalogMatch?.brand ??
      (typeof req.query.brand === 'string' && req.query.brand.trim()
        ? req.query.brand.trim()
        : 'SOLEX');

    const result = await fetchOrGetProductColorImages({
      productId,
      productName,
      brand,
      color,
    });

    res.json(result);
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(__dirname, 'dist');

  if (isProd && fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SOLEX server running at http://localhost:${PORT}`);
  });
}

startServer();
