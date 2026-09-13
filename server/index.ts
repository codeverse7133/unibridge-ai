import 'dotenv/config';
import cors from 'cors';
import express, { type ErrorRequestHandler } from 'express';
import { AuthService } from './auth';
import { registerApiRoutes } from './routes/api';
import { handleDemo } from './routes/demo';
import { DataStore } from './repositories/store';

export interface ServerDependencies {
	store?: DataStore;
	auth?: AuthService;
}

export function createServer(dependencies: ServerDependencies = {}) {
	const app = express();
	const store = dependencies.store ?? new DataStore();
	const auth = dependencies.auth ?? new AuthService();

	app.disable('x-powered-by');
	app.use(cors({ origin: process.env.CORS_ORIGIN?.split(',').map((origin) => origin.trim()) ?? true, credentials: true }));
	app.use(express.json({ limit: '1mb' }));
	app.use(express.urlencoded({ extended: true, limit: '1mb' }));
	app.locals.store = store;
	app.locals.auth = auth;

	app.get('/api/ping', (_request, response) => response.json({ message: process.env.PING_MESSAGE ?? 'ping' }));
	app.get('/api/demo', handleDemo);
	registerApiRoutes(app, store, auth);

	app.use('/api', (_request, response) => response.status(404).json({ error: 'API endpoint not found', code: 'NOT_FOUND' }));
	const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
		console.error(error);
		response.status(500).json({ error: 'Internal server error', code: 'INTERNAL_ERROR' });
	};
	app.use(errorHandler);

	return app;
}
