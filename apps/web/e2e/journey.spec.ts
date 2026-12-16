import { expect, test } from '@playwright/test';

test.describe('premier parcours, sans compte ni réseau', () => {
  test('crée un livre, écrit, note une idée et pose un lieu', async ({ page, baseURL }) => {
    const external: string[] = [];
    page.on('request', (request) => {
      const url = new URL(request.url());
      if (!['localhost', '127.0.0.1'].includes(url.hostname) && !['blob:', 'data:'].includes(url.protocol)) external.push(request.url());
    });

    await page.goto('/');
    await expect(page).toHaveURL(/welcome/);
    await page.getByLabel('Raconte ton histoire en une phrase').fill('Une cartographe découvre que sa carte change le monde.');
    await page.getByRole('button', { name: 'Suivant' }).click();
    await page.getByRole('radio', { name: 'Fantasy' }).click();
    await page.getByRole('button', { name: 'Suivant' }).click();
    await page.getByLabel('Un titre, même provisoire').fill('Les Cendres');
    await page.getByRole('button', { name: 'Commencer' }).click();

    await expect(page.getByText('On écrit le premier chapitre ?')).toBeVisible();
    await page.getByRole('link', { name: 'Écrire' }).first().click();
    const editor = page.locator('.chapter-text');
    await editor.click();
    await editor.pressSequentially('Mira déplia la carte. ');
    await expect(page.locator('.write__footer').getByText(/4 mots/)).toBeVisible();

    await page.getByRole('button', { name: 'Note rapide' }).click();
    await page.getByPlaceholder('Une idée, vite…').fill('Le phare est hanté');
    await page.keyboard.press('Escape');

    await page.goto(`${baseURL}${new URL(page.url()).pathname.replace(/write.*$/, 'map')}`);
    await page.getByRole('button', { name: 'Dessiner une carte' }).click();
    await page.getByRole('button', { name: 'Poser un lieu' }).click();
    await page.locator('.map-canvas').click({ position: { x: 200, y: 150 } });
    await page.getByLabel('Nom du lieu').fill('Le phare');
    await page.getByRole('button', { name: 'Ajouter' }).click();
    await expect(page.locator('.map-places').getByText('Le phare')).toBeVisible();

    await page.reload();
    await expect(page.locator('.map-places').getByText('Le phare')).toBeVisible();
    expect(external).toEqual([]);
  });
});
