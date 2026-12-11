import { CanDeactivateFn } from '@angular/router';

// La página que use este guard tiene que tener estos dos métodos
export interface ConSinGuardar {
  haySinGuardar(): boolean;
  confirmarSalida(): Promise<boolean>;
}

// Si hay algo sin guardar, la página enseña su aviso y el guard espera la respuesta
export const sinGuardarGuard: CanDeactivateFn<ConSinGuardar> = (componente) => {
  if (!componente.haySinGuardar()) {
    return true;    // No hay nada sin guardar: puede salir
  }
  return componente.confirmarSalida();
};
