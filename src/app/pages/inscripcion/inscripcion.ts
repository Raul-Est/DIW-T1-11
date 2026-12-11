import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { InscripcionService } from '../../core/inscripcion-service';
import { VehiculosService } from '../../core/vehiculos-service';
import { ConSinGuardar } from '../../guards/sin-guardar-guard';

@Component({
  selector: 'app-inscripcion',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './inscripcion.html',
  styleUrl: './inscripcion.scss',
})
export class Inscripcion implements ConSinGuardar {
  private readonly inscripcion = inject(InscripcionService);
  private readonly router = inject(Router);
  protected readonly catalogo = inject(VehiculosService).catalogo;
  protected readonly enviado = signal(false);
  protected readonly errorGuardado = this.inscripcion.errorGuardado;
  protected readonly actual = this.inscripcion.piloto();
  protected readonly form = inject(NonNullableFormBuilder).group({
    piloto: [this.actual?.piloto ?? '', [Validators.required, Validators.minLength(3)]],
    copiloto: [this.actual?.copiloto ?? ''],
    vehiculo: [this.actual?.vehiculo ?? '', Validators.required],
    anio: [this.actual?.anio ?? 1965, [Validators.required, Validators.min(1900), Validators.max(1996)]],
    acepto: [false, Validators.requiredTrue],
  });

  // El <dialog> del aviso y la función que da la respuesta al guard
  private readonly aviso = viewChild.required<ElementRef<HTMLDialogElement>>('aviso');
  private respuesta?: (salir: boolean) => void;

  haySinGuardar(): boolean {
    return this.form.dirty && !this.enviado();
  }

  // Abre el aviso y espera a que el usuario elija (lo usa el guard)
  confirmarSalida(): Promise<boolean> {
    this.aviso().nativeElement.showModal();
    return new Promise((resolver) => {
      this.respuesta = resolver;
    });
  }

  protected responderAviso(salir: boolean): void {
    this.respuesta?.(salir);
    this.respuesta = undefined;   // solo se responde una vez
    this.aviso().nativeElement.close();
  }

  protected error(campo: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[campo];
    return control.invalid && (control.touched || this.enviado());
  }

  protected enviar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { piloto, copiloto, vehiculo, anio } = this.form.getRawValue();
    if (this.inscripcion.inscribir({ piloto, copiloto, vehiculo, anio })) {
      this.enviado.set(true);
      void this.router.navigateByUrl('/roadbook');
    }
  }
}
