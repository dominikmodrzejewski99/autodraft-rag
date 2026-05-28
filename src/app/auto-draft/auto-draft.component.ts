import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, EMPTY, Subject, switchMap, tap, timer } from 'rxjs';
import { AutoDraftService } from './auto-draft.service';

export interface ChatMessage {
  id: number;
  author: string;
  timestamp: string;
  content: string;
}

type DraftStatus = 'idle' | 'searching-context' | 'generating' | 'done' | 'error';

const MOCK_MESSAGES: ChatMessage[] = [
  {
    id: 1,
    author: 'Jan Kowalski',
    timestamp: '10:32',
    content: 'Moje zamówienie nie dotarło od 2 tygodni. Numer zamówienia #12345.',
  },
  {
    id: 2,
    author: 'Anna Nowak',
    timestamp: '11:15',
    content: 'Chcę zwrócić produkt, który okazał się wadliwy. Jak mogę to zrobić?',
  },
  {
    id: 3,
    author: 'Piotr Wiśniewski',
    timestamp: '11:47',
    content: 'Zapłaciłem za zamówienie ale nie widzę go na koncie. Gdzie jest mój produkt?',
  },
];

@Component({
  selector: 'app-auto-draft',
  templateUrl: './auto-draft.component.html',
  styleUrl: './auto-draft.component.scss',
})
export class AutoDraftComponent {
  private readonly service = inject(AutoDraftService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly generateTrigger$ = new Subject<ChatMessage>();

  readonly messages = signal<ChatMessage[]>(MOCK_MESSAGES);
  readonly selectedMessageId = signal<number | null>(null);
  readonly draftText = signal('');
  readonly status = signal<DraftStatus>('idle');

  constructor() {
    this.generateTrigger$
      .pipe(
        switchMap(msg => {
          this.draftText.set('');
          this.selectedMessageId.set(msg.id);
          this.status.set('searching-context');

          return timer(700).pipe(
            switchMap(() => {
              this.status.set('generating');
              return this.service.generateDraft(msg.id).pipe(
                tap({ complete: () => this.status.set('done') })
              );
            }),
            catchError(() => {
              this.status.set('error');
              return EMPTY;
            })
          );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: token => this.draftText.update(prev => prev + token),
      });
  }

  onGenerateDraft(msg: ChatMessage): void {
    this.generateTrigger$.next(msg);
  }

  onDraftInput(event: Event): void {
    this.draftText.set((event.target as HTMLTextAreaElement).value);
  }
}
