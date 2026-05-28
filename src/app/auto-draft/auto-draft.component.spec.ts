import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { throwError } from 'rxjs';
import { AutoDraftComponent } from './auto-draft.component';
import { AutoDraftService } from './auto-draft.service';

describe('AutoDraftComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AutoDraftComponent],
    }).compileComponents();
  });

  it('zawiera 3 wiadomości w sygnale messages', () => {
    // Arrange & Act
    const fixture = TestBed.createComponent(AutoDraftComponent);
    const component = fixture.componentInstance;

    // Assert
    expect(component.messages().length).toBe(3);
  });

  it('ma status idle po inicjalizacji', () => {
    // Arrange & Act
    const fixture = TestBed.createComponent(AutoDraftComponent);
    const component = fixture.componentInstance;

    // Assert
    expect(component.status()).toBe('idle');
  });

  it('onDraftInput aktualizuje sygnał draftText', () => {
    // Arrange
    const fixture = TestBed.createComponent(AutoDraftComponent);
    const component = fixture.componentInstance;
    const mockEvent = { target: { value: 'Testowy tekst' } } as unknown as Event;

    // Act
    component.onDraftInput(mockEvent);

    // Assert
    expect(component.draftText()).toBe('Testowy tekst');
  });

  it('onGenerateDraft ustawia selectedMessageId i status searching-context', () => {
    // Arrange
    const fixture = TestBed.createComponent(AutoDraftComponent);
    const component = fixture.componentInstance;
    const msg = component.messages()[0];

    // Act
    component.onGenerateDraft(msg);

    // Assert
    expect(component.selectedMessageId()).toBe(msg.id);
    expect(component.status()).toBe('searching-context');

    fixture.destroy(); // anuluje pending timer(700) przez takeUntilDestroyed
  });

  it('ustawia status error gdy generowanie zgłosi błąd', () => {
    // Arrange - usługa zwraca strumień, który natychmiast się wywala
    vi.useFakeTimers();
    TestBed.overrideProvider(AutoDraftService, {
      useValue: { generateDraft: () => throwError(() => new Error('boom')) },
    });
    const fixture = TestBed.createComponent(AutoDraftComponent);
    const component = fixture.componentInstance;

    // Act - przejdź przez fazę searching-context (700ms) aż do generowania i błędu
    component.onGenerateDraft(component.messages()[0]);
    vi.advanceTimersByTime(700);

    // Assert - błąd jest złapany i odzwierciedlony w statusie
    expect(component.status()).toBe('error');

    fixture.destroy();
    vi.useRealTimers();
  });

  it('po błędzie strumień przeżywa i kolejne generowanie startuje od nowa', () => {
    // Arrange
    vi.useFakeTimers();
    TestBed.overrideProvider(AutoDraftService, {
      useValue: { generateDraft: () => throwError(() => new Error('boom')) },
    });
    const fixture = TestBed.createComponent(AutoDraftComponent);
    const component = fixture.componentInstance;

    // Act - pierwsza generacja kończy się błędem
    component.onGenerateDraft(component.messages()[0]);
    vi.advanceTimersByTime(700);
    expect(component.status()).toBe('error');

    // Act - kolejne kliknięcie nadal działa (catchError nie zabił subskrypcji)
    component.onGenerateDraft(component.messages()[1]);

    // Assert - strumień wciąż reaguje na trigger
    expect(component.selectedMessageId()).toBe(component.messages()[1].id);
    expect(component.status()).toBe('searching-context');

    fixture.destroy();
    vi.useRealTimers();
  });
});
