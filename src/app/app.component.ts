import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ThemeService, Tema } from './services/theme.service';
import { NotasDbService, Nota } from './services/notas-db.service';

interface InfoCache {
  nombre: string;
  entradas: number;
}

@Component({
  selector: 'app-root',
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  readonly version = 'Versión 1.1';

  tema: Tema = 'claro';
  enLinea = navigator.onLine;

  notas: Nota[] = [];
  nueva: Nota = { titulo: '', materia: '', contenido: '', fecha: '' };
  mensaje = '';

  // Panel de evidencias
  estadoSW = 'Comprobando...';
  caches: InfoCache[] = [];
  valorLocalStorage = '';

  constructor(
    private servicioTema: ThemeService,
    private bd: NotasDbService
  ) {}

  async ngOnInit(): Promise<void> {
    this.tema = this.servicioTema.aplicarTemaGuardado();
    window.addEventListener('online', () => this.comprobarConexion());
    window.addEventListener('offline', () => this.comprobarConexion());
    await this.cargarNotas();
    await this.actualizarEvidencias();
  }

  /**
   * Comprueba la conectividad con una petición real (evita falsos positivos de navigator.onLine).
   * Sin red, el Service Worker de Angular responde con un 504 sintético en lugar de rechazar.
   */
  async comprobarConexion(): Promise<void> {
    try {
      const respuesta = await fetch('ping-conexion?t=' + Date.now(), { cache: 'no-store' });
      this.enLinea = respuesta.status !== 504;
    } catch {
      this.enLinea = false;
    }
  }

  cambiarTema(): void {
    this.tema = this.tema === 'claro' ? 'oscuro' : 'claro';
    this.servicioTema.guardarTema(this.tema);
    this.valorLocalStorage = `tema = "${localStorage.getItem('tema')}"`;
  }

  async guardarNota(): Promise<void> {
    if (!this.nueva.titulo.trim() || !this.nueva.contenido.trim()) {
      this.mensaje = 'El título y el contenido son obligatorios.';
      return;
    }
    this.nueva.fecha = new Date().toLocaleString('es-EC');
    await this.bd.agregar({ ...this.nueva });
    this.nueva = { titulo: '', materia: '', contenido: '', fecha: '' };
    this.mensaje = 'Nota guardada en IndexedDB.';
    await this.cargarNotas();
  }

  async eliminarNota(id?: number): Promise<void> {
    if (id === undefined) return;
    await this.bd.eliminar(id);
    await this.cargarNotas();
  }

  private async cargarNotas(): Promise<void> {
    this.notas = (await this.bd.obtenerTodas()).reverse();
  }

  async actualizarEvidencias(): Promise<void> {
    await this.comprobarConexion();
    this.valorLocalStorage = `tema = "${localStorage.getItem('tema') ?? '(sin guardar)'}"`;

    if ('serviceWorker' in navigator) {
      const registro = await navigator.serviceWorker.getRegistration();
      this.estadoSW = registro?.active
        ? `Registrado y activo (${registro.active.scriptURL.split('/').pop()})`
        : 'Aún no registrado';
    } else {
      this.estadoSW = 'No soportado por el navegador';
    }

    if ('caches' in window) {
      const nombres = await window.caches.keys();
      this.caches = [];
      for (const nombre of nombres) {
        const cache = await window.caches.open(nombre);
        const claves = await cache.keys();
        this.caches.push({ nombre, entradas: claves.length });
      }
    }
  }
}
