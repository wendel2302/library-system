import cors from 'cors';
import express from 'express';
import { config } from './config';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import booksRouter from './routes/books';
import borrowsRouter from './routes/borrows';
import finesRouter from './routes/fines';
import membersRouter from './routes/members';
import statsRouter from './routes/stats';

export const app = express();

app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/books', booksRouter);
app.use('/api/members', membersRouter);
app.use('/api/borrows', borrowsRouter);
app.use('/api/fines', finesRouter);
app.use('/api/stats', statsRouter);

app.use(notFoundHandler);
app.use(errorHandler);
