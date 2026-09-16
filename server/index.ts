import 'dotenv/config';
import 'dotenv/config';
import cors from 'cors';
import express, { type ErrorRequestHandler } from 'express';
import { AuthService } from './services/auth.service';
import { registerRoutes } from './routes';
import { handleDemo } from './routes/demo';
import { DataStore } from './repositories/store';
import { errorMiddleware } from './middleware/request.middleware';

export interface ServerDependencies {
    store?: DataStore;
    auth?: AuthService;
}

export function createServer(dependencies: ServerDependencies = {}) {
    const app = express();
    const store = dependencies.store ?? new DataStore();
    const auth = dependencies.auth ?? new AuthService(store.pool);

    app.disable('x-powered-by');
    app.use(cors({ origin: process.env.CORS_ORIGIN?.split(',').map((origin) => origin.trim()) ?? true, credentials: true }));
    app.use(express.json({ limit: '1mb' }));
    app.use(express.urlencoded({ extended: true, limit: '1mb' }));
    app.locals.store = store;
    app.locals.auth = auth;

    app.get('/api/ping', (_request, response) => response.json({ message: process.env.PING_MESSAGE ?? 'ping' }));
    app.get('/api/demo', handleDemo);
    app.get('/health', async (_request, response) =>
        response.json({ service: 'unibridge-api', status: 'ok', database: await store.health(), timestamp: new Date().toISOString() }),
    );
    app.get('/api/v1/health', async (_request, response) =>
        response.json({ service: 'unibridge-api', status: 'ok', database: await store.health(), timestamp: new Date().toISOString() }),
    );

    registerRoutes(app, store, auth);
    app.use('/api', (_request, response) => response.status(404).json({ error: 'API endpoint not found', code: 'NOT_FOUND' }));
    app.use(errorMiddleware as ErrorRequestHandler);
    return app;
}
