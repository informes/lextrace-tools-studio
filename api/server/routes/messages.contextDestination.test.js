jest.mock('~/models', () => ({
  getMessages: jest.fn(),
  updateMessage: jest.fn(),
}));

jest.mock('~/server/middleware', () => ({
  requireJwtAuth: (req, _res, next) => next(),
  validateMessageReq: (req, _res, next) => next(),
}));

jest.mock('@librechat/api', () => ({
  unescapeLaTeX: jest.fn(),
  countTokens: jest.fn(),
  sendFeedbackScore: jest.fn(),
  traceIdForMessage: jest.fn(),
}));

jest.mock('~/server/services/Artifacts/update', () => ({
  findAllArtifacts: jest.fn(),
  replaceArtifactContent: jest.fn(),
}));

const express = require('express');
const request = require('supertest');
const db = require('~/models');
const messagesRouter = require('./messages');

describe('M13 context destination endpoint', () => {
  let app;

  beforeEach(() => {
    jest.clearAllMocks();
    app = express();
    app.use(express.json());
    app.use((req, _res, next) => {
      req.user = { id: 'user-1' };
      next();
    });
    app.use('/api/messages', messagesRouter);
  });

  test('persists destination and curation metadata', async () => {
    db.getMessages.mockResolvedValueOnce([
      { messageId: 'm1', conversationId: 'c1', isCreatedByUser: true },
    ]);
    db.updateMessage.mockImplementation(async (_userId, update) => update);

    const response = await request(app)
      .put('/api/messages/c1/m1/context-destination')
      .send({ destination: 'reserve', comment: '  conservar para consulta  ' });

    expect(response.status).toBe(200);
    expect(db.updateMessage).toHaveBeenCalledTimes(1);
    expect(db.updateMessage).toHaveBeenCalledWith(
      'user-1',
      expect.objectContaining({
        messageId: 'm1',
        ltContextDestination: 'reserve',
        ltCurationComment: 'conservar para consulta',
        ltCuratedBy: 'user-1',
        ltCuratedAt: expect.any(Date),
      }),
      { context: 'updateContextDestination' },
    );
  });

  test('rejects invalid destinations', async () => {
    const response = await request(app)
      .put('/api/messages/c1/m1/context-destination')
      .send({ destination: 'invalid' });

    expect(response.status).toBe(400);
    expect(db.getMessages).not.toHaveBeenCalled();
    expect(db.updateMessage).not.toHaveBeenCalled();
  });

  test('returns 404 when the owned message does not exist', async () => {
    db.getMessages.mockResolvedValueOnce([]);

    const response = await request(app)
      .put('/api/messages/c1/missing/context-destination')
      .send({ destination: 'main' });

    expect(response.status).toBe(404);
    expect(db.updateMessage).not.toHaveBeenCalled();
  });

  test('excludes the linked response when requested from a user message', async () => {
    db.getMessages
      .mockResolvedValueOnce([
        { messageId: 'u1', conversationId: 'c1', isCreatedByUser: true },
      ])
      .mockResolvedValueOnce([{ messageId: 'a1' }]);
    db.updateMessage.mockImplementation(async (_userId, update) => update);

    const response = await request(app)
      .put('/api/messages/c1/u1/context-destination')
      .send({
        destination: 'excluded',
        comment: 'descartar pareja',
        excludeLinkedResponse: true,
      });

    expect(response.status).toBe(200);
    expect(db.updateMessage).toHaveBeenCalledTimes(2);
    expect(db.getMessages).toHaveBeenNthCalledWith(
      2,
      {
        conversationId: 'c1',
        parentMessageId: 'u1',
        user: 'user-1',
        isCreatedByUser: false,
      },
      'messageId',
      { limit: 1 },
    );
    expect(db.updateMessage).toHaveBeenLastCalledWith(
      'user-1',
      expect.objectContaining({
        messageId: 'a1',
        ltContextDestination: 'excluded',
        ltCuratedBy: 'user-1',
      }),
      { context: 'excludeLinkedResponse' },
    );
  });

  test('rejects linked exclusion from an assistant message', async () => {
    db.getMessages.mockResolvedValueOnce([
      { messageId: 'a1', conversationId: 'c1', isCreatedByUser: false },
    ]);

    const response = await request(app)
      .put('/api/messages/c1/a1/context-destination')
      .send({ destination: 'excluded', excludeLinkedResponse: true });

    expect(response.status).toBe(400);
    expect(db.updateMessage).not.toHaveBeenCalled();
  });
});
