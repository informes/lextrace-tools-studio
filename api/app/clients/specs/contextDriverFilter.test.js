const test = require('node:test');
const assert = require('node:assert/strict');
const { filterAndRelinkContextMessages } = require('../contextDriverFilter');
const messages = [
  { messageId: 'legacy', parentMessageId: 'old' },
  { messageId: 'main', parentMessageId: 'legacy', ltContextDestination: 'main' },
  { messageId: 'reserve', parentMessageId: 'main', ltContextDestination: 'reserve' },
  { messageId: 'rag', parentMessageId: 'reserve', ltContextDestination: 'rag' },
  { messageId: 'excluded', parentMessageId: 'rag', ltContextDestination: 'excluded' },
];
const ids = (items) => items.map((item) => item.messageId);
test('Main', () => assert.deepEqual(ids(filterAndRelinkContextMessages(messages, 'main', 'ROOT')), ['legacy', 'main']));
test('Main + Reserva', () => assert.deepEqual(ids(filterAndRelinkContextMessages(messages, 'main_plus_reserve', 'ROOT')), ['legacy', 'main', 'reserve']));
test('Solo Reserva', () => assert.deepEqual(ids(filterAndRelinkContextMessages(messages, 'reserve_only', 'ROOT')), ['reserve']));
test('RAG y Excluir nunca entran directo', () => {
  for (const mode of ['main', 'main_plus_reserve', 'reserve_only']) {
    const result = ids(filterAndRelinkContextMessages(messages, mode, 'ROOT'));
    assert.equal(result.includes('rag'), false);
    assert.equal(result.includes('excluded'), false);
  }
});
test('reencadena sin mutar la fuente', () => {
  const before = structuredClone(messages);
  const result = filterAndRelinkContextMessages(messages, 'main_plus_reserve', 'ROOT');
  assert.equal(result[0].parentMessageId, 'ROOT');
  assert.equal(result[1].parentMessageId, 'legacy');
  assert.equal(result[2].parentMessageId, 'main');
  assert.deepEqual(messages, before);
});
