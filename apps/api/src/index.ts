import { Hono } from 'hono';
import { cors } from 'hono/cors';

export interface Env {
  HISAB_AUTH_KV: KVNamespace;
  GOOGLE_CLIENT_ID: string;
  GOOGLE_CLIENT_SECRET: string;
  SESSION_SECRET: string;
  ENCRYPTION_KEY: string;
  APP_URL: string;
}

const app = new Hono<{ Bindings: Env }>();

app.use('*', cors({
  origin: (origin) => origin,
  credentials: true,
}));

app.get('/api/health', (c) => {
  return c.json({
    status: 'ok',
    service: 'HISAB API Gateway',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

export default app;
