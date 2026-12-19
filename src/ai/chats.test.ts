import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addMessage, chatDay, forSaving, MAX_CHATS, oldChatNote, readChats, restoreChat, toSend, type Chat, type SavedMessage } from './chats.ts';

const at = (d: number, h = 10) => new Date(2026, 11, d, h).getTime();
const q = (content: string, when = at(18)): SavedMessage => ({ role: 'user', content, at: when });
const a = (content: string, when = at(18)): SavedMessage => ({ role: 'assistant', content, at: when });

test('chats: the first question names the chat, and the latest used comes first', () => {
  let chats = addMessage([], '1', q('When is\n my next  exam?', at(16)));
  chats = addMessage(chats, '2', q('Plan my week', at(17)));
  assert.deepEqual(chats.map((c) => c.id), ['2', '1']);
  chats = addMessage(chats, '1', a('Tuesday.', at(18)));
  assert.deepEqual(chats.map((c) => c.id), ['1', '2']);
  assert.equal(chats[0].title, 'When is my next exam?');
  assert.equal(chats[0].messages.length, 2);
});

test('chats: an answer to a deleted chat does not bring it back', () => {
  assert.deepEqual(addMessage([], '1', a('Late answer')), []);
});

test('chats: undo puts a chat back in its place', () => {
  const chats = ['1', '2', '3'].reduce<Chat[]>((all, id) => addMessage(all, id, q(id, at(Number(id)))), []);
  assert.deepEqual(restoreChat(chats.filter((c) => c.id !== '2'), chats[1]), chats);
});

test('chats: only so many are kept, and they always fit', () => {
  let chats: Chat[] = [];
  for (let i = 0; i < MAX_CHATS + 5; i++) chats = addMessage(chats, String(i), q('x', at(1) + i));
  assert.equal(chats.length, MAX_CHATS);
  assert.equal(chats[0].id, String(MAX_CHATS + 4));
  const huge = chats.map((c) => ({ ...c, messages: Array.from({ length: 80 }, () => a('y'.repeat(3000))) }));
  const saved = forSaving(huge);
  assert.ok(saved.length >= 1 && saved.length < MAX_CHATS);
  assert.equal(saved[0].messages.length, 60);
  assert.ok(JSON.stringify(saved).length < 410_000);
});

test('chats: saved ones read back, damaged ones are left out', () => {
  const chats = addMessage([], '1', q('hi'));
  assert.deepEqual(readChats(JSON.stringify(chats)), chats);
  assert.deepEqual(readChats(JSON.stringify([...chats, null, { id: '2' }, { ...chats[0], messages: [] }])), chats);
  for (const bad of [null, '', '{', '{}', 'null']) assert.deepEqual(readChats(bad), []);
});

test('sending: takes turns, starts and ends with a question, and is never too long', () => {
  // "b" failed and the student asked something else.
  assert.deepEqual(toSend([q('a'), a('1'), q('b'), q('c')]).map((m) => m.content), ['a', '1', 'c']);
  for (let n = 1; n < 45; n += 2) {
    const sent = toSend(Array.from({ length: n }, (_, i) => (i % 2 ? a(`${i}`) : q(`${i}`))));
    assert.ok(sent.length <= 16 && sent[0].role === 'user' && sent[sent.length - 1].content === `${n - 1}`);
    assert.ok(sent.every((m, i) => !i || m.role !== sent[i - 1].role));
  }
});

test('sending: an old chat says so', () => {
  assert.equal(oldChatNote([q('a', at(18, 8))], at(18, 20)), '');
  assert.match(oldChatNote([q('a', at(17, 23)), a('b'), q('c')], at(18, 1)), /Thu Dec 17 2026/);
});

test('chats: day names', () => {
  const w = { today: 'Today', yesterday: 'Yesterday', months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] };
  const now = new Date(2027, 0, 1, 9).getTime();
  assert.equal(chatDay(new Date(2027, 0, 1, 0, 5).getTime(), now, w), 'Today');
  assert.equal(chatDay(new Date(2026, 11, 31, 23).getTime(), now, w), 'Yesterday');
  assert.equal(chatDay(at(14), now, w), '14 Dec 2026');
  assert.equal(chatDay(at(14), at(18), w), '14 Dec');
});
