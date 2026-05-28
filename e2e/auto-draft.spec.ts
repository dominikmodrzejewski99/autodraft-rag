import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('wyświetla 3 wiadomości klientów', async ({ page }) => {
  // Arrange & Act - strona załadowana w beforeEach

  // Assert
  const buttons = page.getByRole('button', { name: 'Generuj draft' });
  await expect(buttons).toHaveCount(3);
});

test('generuje draft po kliknięciu przycisku', async ({ page }) => {
  // Arrange
  const firstGenerateBtn = page.getByRole('button', { name: 'Generuj draft' }).first();
  const statusRegion = page.getByRole('status');
  const draftTextarea = page.getByLabel('Pole edycji odpowiedzi');

  // Act - kliknięcie uruchamia sekwencję: RAG -> generowanie -> wynik
  await firstGenerateBtn.click();

  // Assert - region statusu pokazuje aktywny etap. Łączone okno faz searching-context
  // (700ms) i generating (~2.5s) jest stabilne; nie zakładamy trafienia konkretnej fazy,
  // bo searching-context trwa tylko 700ms i bywa nieuchwytne na wolnym CI.
  await expect(statusRegion).toContainText(/Szukam kontekstu w bazie wiedzy|Generuję odpowiedź/);

  // Assert - po zakończeniu streamingu textarea zawiera wygenerowany draft (stan stabilny)
  await expect(draftTextarea).toHaveValue(/Szanowny Panie Janie/, { timeout: 10000 });
});

test('kliknięcie drugiej wiadomości podczas generowania resetuje draft', async ({ page }) => {
  // Arrange
  const buttons = page.getByRole('button', { name: 'Generuj draft' });
  const messageItems = page.locator('.message-item');
  const draftTextarea = page.getByLabel('Pole edycji odpowiedzi');

  // Act - uruchom generowanie dla pierwszej wiadomości; zaznaczenie to stan stabilny
  await buttons.nth(0).click();
  await expect(messageItems.nth(0)).toHaveClass(/selected/);

  // Act - kliknij drugą wiadomość, gdy pierwsza jeszcze się generuje
  await buttons.nth(1).click();

  // Assert - zaznaczenie przełącza się na drugą wiadomość (reset stanu)
  await expect(messageItems.nth(1)).toHaveClass(/selected/);
  await expect(messageItems.nth(0)).not.toHaveClass(/selected/);

  // Assert - textarea kończy z draftem drugiej wiadomości (Anna), nie pierwszej
  await expect(draftTextarea).toHaveValue(/Szanowna Pani Anno/, { timeout: 10000 });
});
