import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import i18n from '../../i18n';
import V2InviteRedeem from '../components/V2InviteRedeem';

const mockApi = { get: jest.fn(), post: jest.fn() };
jest.mock('../../context/AuthContext', () => ({
  useAuth: () => ({ isAuthenticated: true, loading: false }),
}));
jest.mock('../hooks/useV2Api', () => ({ useV2Api: () => mockApi }));

const renderInvite = () => render(
  <MemoryRouter initialEntries={['/v2/invite/' + 'a'.repeat(32)]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
    <Routes><Route path="/v2/invite/:token" element={<V2InviteRedeem />} /></Routes>
  </MemoryRouter>,
);

beforeEach(async () => {
  jest.clearAllMocks();
  await i18n.changeLanguage('zh-CN');
  mockApi.get.mockResolvedValue({
    token: 'a'.repeat(32),
    pod: { _id: 'fixture-pod', name: '隔离空间', memberCount: 1 },
    alreadyMember: false,
  });
});
afterEach(async () => { await i18n.changeLanguage('en'); });

test('an invite expiring on an open preview explains rejection in the selected language', async () => {
  mockApi.post.mockRejectedValue({ response: { status: 404, data: { msg: 'Invite invalid or expired' } } });
  renderInvite();
  fireEvent.click(await screen.findByRole('button', { name: '加入 隔离空间' }));
  expect(await screen.findByText('该邀请已失效。')).toBeInTheDocument();
  expect(screen.queryByText('Invite invalid or expired')).not.toBeInTheDocument();
});

test('opening an expired invite explains unavailability in the selected language', async () => {
  mockApi.get.mockRejectedValue({ response: { status: 404, data: { msg: 'Invite invalid or expired' } } });
  renderInvite();
  expect(await screen.findByRole('heading', { name: '邀请不可用' })).toBeInTheDocument();
  expect(await screen.findByText('该邀请已失效。')).toBeInTheDocument();
  expect(screen.queryByText('Invite invalid or expired')).not.toBeInTheDocument();
});
