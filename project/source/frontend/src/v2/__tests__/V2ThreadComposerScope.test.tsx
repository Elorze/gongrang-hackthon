// @ts-nocheck
import React from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import axios from 'axios';
import V2Thread from '../components/V2Thread';
import { AuthContext } from '../../context/AuthContext';
import i18n, { i18nReady } from '../../i18n';

jest.mock('../../context/SocketContext', () => ({ useSocket: () => ({ socket: null, connected: false }) }));
jest.mock('axios', () => {
  const mock = { get: jest.fn(() => Promise.resolve({ data: {} })), post: jest.fn(() => Promise.resolve({ data: {} })), patch: jest.fn(), delete: jest.fn(), defaults: { baseURL: '', headers: { common: {} } }, interceptors: { request: { use: jest.fn(), eject: jest.fn() }, response: { use: jest.fn(), eject: jest.fn() } } };
  return { __esModule: true, default: mock, ...mock };
});
const auth = { currentUser: { _id: 'qa-user', username: 'QA' }, user: { _id: 'qa-user' }, token: 'synthetic', isAuthenticated: true, loading: false };
const detail = (id, sendMessage = jest.fn()) => ({ pod: { _id: id, name: `Space ${id}`, type: 'chat', createdBy: 'qa-user' }, members: [{ _id: 'qa-user', username: 'QA' }], messages: [], agents: [], loading: false, error: null, sendMessage, refresh: jest.fn() });
const tree = (d) => <AuthContext.Provider value={auth}><MemoryRouter><V2Thread detail={d}/></MemoryRouter></AuthContext.Provider>;
const input = () => document.querySelector('textarea');
const send = () => document.querySelector('.v2-composer__send');
const deferred = () => { let resolve, reject; const promise = new Promise((r, j) => { resolve = r; reject = j; }); return { promise, resolve, reject }; };
const type = (text) => fireEvent.change(input(), { target: { value: text } });
beforeAll(async () => { Element.prototype.scrollIntoView = jest.fn(); await i18nReady; await i18n.changeLanguage('en'); });
afterEach(cleanup);

test('late upload failure is visible only in its originating space', async () => {
  const upload = deferred(); axios.post.mockImplementationOnce(() => upload.promise);
  const a = detail('A'), b = detail('B'); const view = render(tree(a));
  fireEvent.change(document.querySelector('input[type=file]'), { target: { files: [new File(['QA'], 'qa.txt')] } });
  view.rerender(tree(b));
  await act(async () => upload.reject({ response: { data: { msg: 'QA A upload failed' } } }));
  expect(screen.queryByText('QA A upload failed')).toBeNull();
  view.rerender(tree(a)); expect(screen.getByText('QA A upload failed')).toBeInTheDocument();
});

test('a pending attachment belongs to its original space', async () => {
  const upload = deferred();
  axios.post.mockImplementationOnce(() => upload.promise);
  const a = detail('A'), b = detail('B');
  const view = render(tree(a)); type('A text');
  fireEvent.change(document.querySelector('input[type=file]'), { target: { files: [new File(['QA'], 'qa.txt', { type: 'text/plain' })] } });
  view.rerender(tree(b)); type('B text');
  expect(document.querySelector('button[aria-label="Add"]')).not.toBeDisabled();
  await act(async () => upload.resolve({ data: { fileName: 'qa.txt', originalName: 'qa.txt', size: 2, kind: 'file' } }));
  expect(input()).toHaveValue('B text');
  view.rerender(tree(a));
  expect(input().value).toContain('A text [[upload:qa.txt|qa.txt|2|file]]');
});

test('switching spaces isolates unsent text and returning restores each draft', () => {
  const a = detail('A'), b = detail('B');
  const view = render(tree(a));
  type('private A draft');
  view.rerender(tree(b));
  expect(input()).toHaveValue('');
  type('private B draft');
  view.rerender(tree(a));
  expect(input()).toHaveValue('private A draft');
  view.rerender(tree(b));
  expect(input()).toHaveValue('private B draft');
});

test('reply target stays with its own space through switching', () => {
  const a = detail('A'), b = detail('B');
  a.messages = [{ id: '101', pod_id: 'A', user_id: 'qa-other', content: 'A root', message_type: 'text', created_at: '2026-11-20T00:00:00Z', user: { username: 'Teammate' } }];
  const view = render(tree(a));
  fireEvent.click(screen.getByRole('button', { name: 'Reply to Teammate' }));
  expect(screen.getByRole('button', { name: 'Cancel reply' })).toBeInTheDocument();
  view.rerender(tree(b));
  expect(screen.queryByRole('button', { name: 'Cancel reply' })).toBeNull();
  view.rerender(tree(a));
  expect(screen.getByRole('button', { name: 'Cancel reply' })).toBeInTheDocument();
});

test('thread target stays with its own space through switching', () => {
  const a = detail('A'), b = detail('B');
  a.messages = [{ id: '101', pod_id: 'A', user_id: 'qa-other', content: 'A root', message_type: 'text', created_at: '2026-11-20T00:00:00Z', user: { username: 'Teammate' } }];
  const view = render(tree(a));
  fireEvent.click(document.querySelector('.v2-msg__action--thread') || screen.getByRole('button', { name: /thread from Teammate/i }));
  expect(document.querySelector('.v2-composer__tag-cancel')).not.toBeNull();
  view.rerender(tree(b));
  expect(document.querySelector('.v2-composer__tag-cancel')).toBeNull();
  view.rerender(tree(a));
  expect(document.querySelector('.v2-composer__tag-cancel')).not.toBeNull();
});

test('pending sends and late acknowledgements stay with the originating space', async () => {
  const ackA = deferred(), ackB = deferred();
  const a = detail('A', jest.fn(() => ackA.promise)), b = detail('B', jest.fn(() => ackB.promise));
  const view = render(tree(a));
  type('same words'); fireEvent.click(send());
  expect(a.sendMessage).toHaveBeenCalledTimes(1);
  view.rerender(tree(b)); type('same words');
  expect(send()).not.toBeDisabled();
  fireEvent.click(send());
  expect(b.sendMessage).toHaveBeenCalledTimes(1);
  await act(async () => ackA.resolve({ id: '201' }));
  expect(input()).toHaveValue('same words');
  expect(send()).toBeDisabled();
  view.rerender(tree(a)); expect(input()).toHaveValue('');
  type('new A after ACK');
  view.rerender(tree(b));
  await act(async () => ackB.resolve({ id: '202' }));
  expect(input()).toHaveValue('');
  view.rerender(tree(a)); expect(input()).toHaveValue('new A after ACK');
});
