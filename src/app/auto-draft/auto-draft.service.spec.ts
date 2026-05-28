import { vi } from 'vitest';
import { AutoDraftService } from './auto-draft.service';

describe('AutoDraftService', () => {
  let sut: AutoDraftService;

  beforeEach(() => {
    vi.useFakeTimers();
    sut = new AutoDraftService();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('emituje tokeny składające się na pełny draft dla id=1', () => {
    // Arrange
    const emitted: string[] = [];
    sut.generateDraft(1).subscribe({ next: t => emitted.push(t) });

    // Act
    vi.runAllTimers();

    // Assert
    expect(emitted.join('')).toContain('Szanowny Panie Janie');
  });

  it('kończy emisję po wyemitowaniu wszystkich tokenów', () => {
    // Arrange
    let completed = false;
    sut.generateDraft(1).subscribe({ complete: () => (completed = true) });

    // Act
    vi.runAllTimers();

    // Assert
    expect(completed).toBe(true);
  });

  it('dla nieznanego id emituje tokeny domyślnej odpowiedzi', () => {
    // Arrange
    const emitted: string[] = [];
    sut.generateDraft(999).subscribe({ next: t => emitted.push(t) });

    // Act
    vi.runAllTimers();

    // Assert
    expect(emitted.join('')).toContain('Dziękujemy');
  });
});
