import { Injectable } from '@angular/core';

export type Tema = 'claro' | 'oscuro';

/**
 * Servicio de preferencias del usuario mediante Local Storage (Opción A).
 * La preferencia de tema persiste aunque se cierre el navegador.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly CLAVE = 'tema';

  obtenerTema(): Tema {
    return (localStorage.getItem(this.CLAVE) as Tema) ?? 'claro';
  }

  guardarTema(tema: Tema): void {
    localStorage.setItem(this.CLAVE, tema);
    document.body.classList.toggle('tema-oscuro', tema === 'oscuro');
  }

  aplicarTemaGuardado(): Tema {
    const tema = this.obtenerTema();
    document.body.classList.toggle('tema-oscuro', tema === 'oscuro');
    return tema;
  }
}
