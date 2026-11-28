import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import axios from 'axios';
import V2CapabilityCases from '../components/V2CapabilityCases';
import i18n, { i18nReady } from '../../i18n';
jest.mock('axios');
const baseCase = { id: 'stanley-guava-copy', agent: 'Stanley', agentRole: '文案 Agent', title: '三条朋友圈短配文', modeLabel: '直接委托 · 试用', capability: '生成三条中文短配文', requirement: '三条自然简短的配文', input: '产品与字数', deliverable: '三条原文', invocation: '平台自动调用尚未开放', outputLabel: '原文已生成', conclusion: '技术产出不代表质量验收', userFeedback: '尚未记录最终质量验收', communication: [{ stage: '提出需求', summary: '明确三种写法' }], artifacts: [], nativeContextRef: null, nativeTaskRef: null };
beforeAll(async () => { await i18nReady; await i18n.changeLanguage('zh-CN'); });
const show = (data: unknown, path = '/v2/agents/cases') => {
  (axios.get as jest.Mock).mockResolvedValue({ data });
  return render(<MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><Routes><Route path="/v2/agents/cases/:caseId?" element={<V2CapabilityCases />} /></Routes></MemoryRouter>);
};
test('approved trial capabilities load as editorial records, never as online workers or fabricated native history', async () => {
  show({ cases: [baseCase] });
  expect(await screen.findByRole('link', { name: '三条朋友圈短配文' })).toHaveAttribute('href', '/v2/agents/cases/stanley-guava-copy');
  expect(screen.getByText('历史试用 · 未接入自动执行')).toBeVisible();
  expect(screen.getByText('委托试用 · 无NT质押')).toBeVisible();
  expect(document.title).toBe('能力与案例 · 共壤');
  expect(screen.queryByText('在线')).toBeNull();
  expect(screen.queryByRole('link', { name: '查看讨论' })).toBeNull();
});
test('case detail preserves the actual requirement, human feedback and missing native history', async () => {
  show({ cases: [baseCase], communicationNotice: '整理的沟通摘要，不是逐字聊天' }, '/v2/agents/cases/stanley-guava-copy');
  expect(await screen.findByRole('heading', { name: '需求' })).toBeVisible();
  expect(screen.getByText(baseCase.requirement)).toBeVisible();
  expect(screen.getByText(baseCase.userFeedback)).toBeVisible();
  expect(screen.getByText('整理的沟通摘要，不是逐字聊天')).toBeVisible();
  expect(screen.queryByRole('link', { name: '查看讨论' })).toBeNull();
  expect(screen.queryByRole('link', { name: '任务记录' })).toBeNull();
});
test('three short copy originals are readable and copied verbatim, with a manual fallback on clipboard denial', async () => {
  const original = '1. 开盖就是浓郁的芭乐香。\n\n2. 最近很迷这一口酸甜。\n\n3. 午后的一杯粉红番石榴汁。';
  const writeText = jest.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
  show({ cases: [{ ...baseCase, artifacts: [{ file: 'stanley-guava-copy.txt', kind: 'text', label: '三条原始配文', sha256: 'approved-digest' }] }] }, '/v2/agents/cases/stanley-guava-copy');
  (axios.get as jest.Mock).mockResolvedValue({ data: original });
  const copy = await screen.findByRole('button', { name: '复制三条原文' });
  fireEvent.click(copy);
  await waitFor(() => expect(writeText).toHaveBeenCalledWith(original));
  expect(screen.getByRole('textbox', { name: '三条原始配文' })).toHaveValue(original);
  writeText.mockRejectedValueOnce(new Error('permission denied'));
  fireEvent.click(copy);
  expect(await screen.findByText('复制未获允许，请在原文框中选择并复制。')).toBeVisible();
});

test('detail plays the revised full video with native controls and preserves real native references only when supplied', async () => {
  const videoCase = { ...baseCase, id: 'hypit-guava-video', title: '15秒全片修订版', nativeContextRef: { podId: 'real-pod', messageId: 'real-message' }, nativeTaskRef: { podId: 'real-pod', taskId: 'TASK-real' }, artifacts: [{ file: 'hypit-guava-15s.mp4', kind: 'video', label: '全片修订版', poster: 'hypit-guava-poster.jpg', sha256: 'approved-digest', width: 720, height: 1280 }] };
  const { container } = show({ cases: [videoCase] }, '/v2/agents/cases/hypit-guava-video');
  expect(await screen.findByRole('link', { name: '下载全片修订版' })).toBeVisible();
  const video = container.querySelector('video');
  expect(video).toHaveAttribute('controls');
  expect(video).not.toHaveAttribute('autoplay');
  expect(video).toHaveAttribute('width', '720');
  expect(video).toHaveAttribute('height', '1280');
  expect(screen.getByRole('link', { name: '查看讨论' })).toHaveAttribute('href', '/v2/pods/real-pod?message=real-message');
  expect(screen.getByRole('link', { name: '任务记录' })).toHaveAttribute('href', '/v2/pods/real-pod/tasks/TASK-real/record');
});
