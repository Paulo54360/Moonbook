import { test } from '@playwright/test';

test.skip(!process.env.SCREENSHOTS, 'captures manuelles uniquement');

test('captures des écrans clés', async ({ page }, info) => {
  const dir = `e2e/shots/${info.project.name}`;
  await page.goto('/');
  await page.screenshot({ path: `${dir}/01-welcome.png` });
  await page.getByLabel('Raconte ton histoire en une phrase').fill('Une cartographe découvre que sa carte change le monde.');
  await page.getByRole('button', { name: 'Suivant' }).click();
  await page.getByRole('radio', { name: 'Fantasy' }).click();
  await page.getByRole('button', { name: 'Suivant' }).click();
  await page.getByLabel('Un titre, même provisoire').fill('Les Cendres d’Aurelys');
  await page.getByRole('button', { name: 'Commencer' }).click();
  await page.getByText('On écrit le premier chapitre ?').waitFor();
  await page.screenshot({ path: `${dir}/02-home.png` });
  const base = new URL(page.url()).pathname.replace(/\/home$/, '');
  await page.getByRole('link', { name: 'Écrire' }).first().click();
  const editor = page.locator('.chapter-text');
  await editor.click();
  await editor.pressSequentially('Mira déplia la carte sur la table du phare. Les côtes avaient bougé pendant la nuit.');
  await page.keyboard.press('Enter');
  await editor.pressSequentially('Personnage principal la regardait sans rien dire.');
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${dir}/03-write.png` });
  await page.goto(`${base}/sheets`);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${dir}/04-sheets.png` });
  await page.goto(`${base}/map`);
  await page.getByRole('button', { name: 'Dessiner une carte' }).click();
  await page.waitForTimeout(400);
  if (info.project.name === 'desktop') {
    await page.getByRole('button', { name: 'Pinceau' }).click();
    const box = (await page.locator('.map-canvas').boundingBox())!;
    await page.mouse.move(box.x + 200, box.y + 200);
    await page.mouse.down();
    for (let i = 0; i < 20; i += 1) await page.mouse.move(box.x + 200 + i * 20, box.y + 200 + Math.sin(i / 3) * 60);
    await page.mouse.up();
    await page.getByRole('radio', { name: 'Montagne' }).click();
    await page.mouse.move(box.x + 300, box.y + 150);
    await page.mouse.down();
    for (let i = 0; i < 10; i += 1) await page.mouse.move(box.x + 300 + i * 15, box.y + 150 + i * 5);
    await page.mouse.up();
  }
  await page.getByRole('button', { name: 'Poser un lieu' }).click();
  await page.locator('.map-canvas').click({ position: { x: 260, y: 220 } });
  await page.getByLabel('Nom du lieu').fill('Le phare');
  await page.getByRole('button', { name: 'Ajouter' }).click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${dir}/05-map.png` });
});
