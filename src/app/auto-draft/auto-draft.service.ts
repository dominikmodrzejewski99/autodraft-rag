import { Injectable } from '@angular/core';
import { interval, map, Observable, take } from 'rxjs';

const MOCK_DRAFTS: Record<number, string> = {
  1: 'Szanowny Panie Janie, przepraszamy za opóźnienie zamówienia nr #12345. Weryfikujemy aktualny status przesyłki u naszego przewoźnika. Skontaktujemy się z Panem w ciągu 24 godzin z dokładnymi informacjami. Przepraszamy za wszelkie niedogodności.',
  2: 'Szanowna Pani Anno, rozumiemy Pani sytuację. Aby zrealizować zwrot wadliwego produktu, proszę wypełnić formularz zwrotu dostępny w panelu klienta i dołączyć zdjęcia wady. Zwrot zostanie rozpatrzony w ciągu 5 dni roboczych.',
  3: 'Szanowny Panie Piotrze, potwierdzamy otrzymanie płatności za Pana zamówienie. Zamówienie jest aktualnie w trakcie realizacji i powinno pojawić się na Pana koncie w ciągu 2-3 godzin. Przepraszamy za tymczasowe opóźnienie.',
};

@Injectable({
  providedIn: 'root',
})

export class AutoDraftService {
  generateDraft(messageId: number): Observable<string> {
    const text =
      MOCK_DRAFTS[messageId] ??
      'Dziękujemy za kontakt. Nasz zespół wkrótce odpowie na Pana/Pani wiadomość.';
    const words = text.split(' ');

    return interval(80).pipe(
      take(words.length),
      map(i => (i > 0 ? ' ' : '') + words[i])
    );
  }
}
