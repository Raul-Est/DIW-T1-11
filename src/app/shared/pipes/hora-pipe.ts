import { Pipe, PipeTransform } from '@angular/core';

// "09:30:00" -> "09:30"  (sin hora -> "—")
@Pipe({ name: 'hora' })
export class HoraPipe implements PipeTransform {

  transform(valor: string | null | undefined): string {
    return valor
      ? valor.slice(0, 5)
      : '—';
  }
}
