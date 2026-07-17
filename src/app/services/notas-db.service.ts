import { Injectable } from '@angular/core';

export interface Nota {
  id?: number;
  titulo: string;
  materia: string;
  contenido: string;
  fecha: string;
}

/**
 * Servicio de información estructurada mediante IndexedDB (Opción C).
 * Base de datos: NotasDB · Almacén de objetos: "notas" (clave autoincremental).
 */
@Injectable({ providedIn: 'root' })
export class NotasDbService {
  private readonly NOMBRE_BD = 'NotasDB';
  private readonly ALMACEN = 'notas';
  private readonly VERSION = 1;

  private abrir(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const solicitud = indexedDB.open(this.NOMBRE_BD, this.VERSION);
      solicitud.onupgradeneeded = () => {
        const bd = solicitud.result;
        if (!bd.objectStoreNames.contains(this.ALMACEN)) {
          const almacen = bd.createObjectStore(this.ALMACEN, {
            keyPath: 'id',
            autoIncrement: true
          });
          almacen.createIndex('materia', 'materia', { unique: false });
        }
      };
      solicitud.onsuccess = () => resolve(solicitud.result);
      solicitud.onerror = () => reject(solicitud.error);
    });
  }

  async agregar(nota: Nota): Promise<number> {
    const bd = await this.abrir();
    return new Promise((resolve, reject) => {
      const tx = bd.transaction(this.ALMACEN, 'readwrite');
      const solicitud = tx.objectStore(this.ALMACEN).add(nota);
      solicitud.onsuccess = () => resolve(solicitud.result as number);
      solicitud.onerror = () => reject(solicitud.error);
    });
  }

  async obtenerTodas(): Promise<Nota[]> {
    const bd = await this.abrir();
    return new Promise((resolve, reject) => {
      const tx = bd.transaction(this.ALMACEN, 'readonly');
      const solicitud = tx.objectStore(this.ALMACEN).getAll();
      solicitud.onsuccess = () => resolve(solicitud.result as Nota[]);
      solicitud.onerror = () => reject(solicitud.error);
    });
  }

  async eliminar(id: number): Promise<void> {
    const bd = await this.abrir();
    return new Promise((resolve, reject) => {
      const tx = bd.transaction(this.ALMACEN, 'readwrite');
      const solicitud = tx.objectStore(this.ALMACEN).delete(id);
      solicitud.onsuccess = () => resolve();
      solicitud.onerror = () => reject(solicitud.error);
    });
  }
}
