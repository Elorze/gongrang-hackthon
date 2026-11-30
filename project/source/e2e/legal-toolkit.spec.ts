import { test, expect } from './fixtures/auth';

const SCENES = [
  { id: 'remix', title: '既有设计成果授权协议', article: '第一条 成果与权利来源' },
  { id: 'cooperation', title: '项目合作服务协议', article: '第一条 合作关系与项目确认' },
  { id: 'agency', title: '项目中介服务协议', article: '第一条 项目介绍与双方分工' },
  { id: 'cocreate', title: '项目共创合作协议', article: '第一条' },
] as const;

test.describe('Community legal toolkit page', () => {
  test('browse four scenes and download agreement docx', async ({ authenticatedPage: page }) => {
    await page.goto('/v2/home');
    await expect(page.getByTestId('community-home-page')).toBeVisible({ timeout: 20000 });

    await page.getByTestId('home-legal-toolkit-btn').click();
    await expect(page).toHaveURL(/\/v2\/legal/);
    await expect(page.getByTestId('legal-toolkit-page')).toBeVisible();
    await expect(page.getByRole('heading', { name: '社区法律工具包' })).toBeVisible();

    for (const scene of SCENES) {
      await page.getByTestId(`legal-scene-tab-${scene.id}`).click();
      await expect(page.getByTestId(`legal-scene-panel-${scene.id}`)).toBeVisible();
      const body = page.getByTestId(`legal-doc-body-${scene.id}`);
      await expect(body).toBeVisible();
      await expect(body.getByRole('heading', { name: scene.title })).toBeVisible();
      await expect(body.getByText(scene.article, { exact: false }).first()).toBeVisible();
    }

    const downloadPromise = page.waitForEvent('download', { timeout: 15000 });
    await page.getByTestId('legal-download-cocreate').click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toContain('项目共创合作协议');

    const guideDownloadPromise = page.waitForEvent('download', { timeout: 15000 });
    await page.getByTestId('legal-download-guide').click();
    const guideDownload = await guideDownloadPromise;
    expect(guideDownload.suggestedFilename()).toContain('场景介绍');
  });
});
