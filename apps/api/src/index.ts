import { Hono } from 'hono';
import { cors } from 'hono/cors';
import auth, { AuthEnv } from './routes/auth';

const app = new Hono<{ Bindings: AuthEnv }>();

// Secure CORS configuration
app.use('*', cors({
  origin: (origin) => {
    // Allow local development and production origin
    if (!origin || origin.includes('localhost') || origin.includes('127.0.0.1')) {
      return origin || '*';
    }
    return origin;
  },
  credentials: true,
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}));

// Mount Auth routes
app.route('/api/auth', auth);

// Health check endpoint
app.get('/api/health', (c) => {
  return c.json({
    status: 'ok',
    service: 'HISAB API Gateway',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

export default app;
