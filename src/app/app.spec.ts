// @vitest-environment jsdom
import '@angular/compiler';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './app';

vi.mock('@angular/core', async (importOriginal) => {
  const core = await importOriginal<typeof import('@angular/core')>();
  return { ...core, afterNextRender: (callback: () => void) => callback() };
});

describe('pantalla de carga inicial', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    sessionStorage.clear();
    document.body.innerHTML = '<div id="app-loader"></div>';
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('espera dos segundos la primera vez y no repite la espera al recargar', async () => {
    new App();
    await vi.advanceTimersByTimeAsync(1999);
    expect(document.getElementById('app-loader')).not.toBeNull();
    expect(sessionStorage.getItem('classic-motor-loader-shown')).toBeNull();

    await vi.advanceTimersByTimeAsync(1);
    expect(document.getElementById('app-loader')).toBeNull();
    expect(sessionStorage.getItem('classic-motor-loader-shown')).toBe('true');

    document.body.innerHTML = '<div id="app-loader"></div>';
    new App();
    expect(document.getElementById('app-loader')).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('permite acceder a la aplicación si se bloquea el almacenamiento', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Acceso denegado', 'SecurityError');
    });
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});

    new App();

    expect(document.getElementById('app-loader')).toBeNull();
    expect(warning).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });
});
