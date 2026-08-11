/**
 * Builds the ephemeral message chain sent to the model for an M13 context mode.
 * The input array and persisted messages are never mutated.
 */
function filterAndRelinkContextMessages(messages, mode = 'main', rootParentId = 'ROOT') {
  const include = (message) => {
    const destination = message.ltContextDestination ?? 'main';
    if (destination === 'rag' || destination === 'excluded') return false;
    if (mode === 'reserve_only') return destination === 'reserve';
    if (mode === 'main_plus_reserve') return destination === 'main' || destination === 'reserve';
    return destination === 'main';
  };
  const result = messages.filter(include).map((message) => ({ ...message }));
  for (let index = 0; index < result.length; index += 1) {
    result[index].parentMessageId = index === 0 ? rootParentId : result[index - 1].messageId;
  }
  return result;
}
module.exports = { filterAndRelinkContextMessages };
