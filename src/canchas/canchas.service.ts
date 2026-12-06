// src/canchas/canchas.service.ts
import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';

import type { Cancha, Reserva } from './interfaces/cancha.interfaces';
@Injectable()
export class CanchasService {
  private canchas: Cancha[] = [
    { id: 1, nombre: 'Cancha sintética 1', deporte: 'futbol', precioPorHora: 25 },
    { id: 2, nombre: 'Cancha sintética 2', deporte: 'futbol', precioPorHora: 25 },
    { id: 3, nombre: 'Coliseo', deporte: 'voley', precioPorHora: 15 },
  ];

  private reservas: Reserva[] = [
    {
      id: 1,
      canchaId: 1,
      nombreCliente: 'Liga barrial Sauces',
      fecha: '2026-11-28',
      horaInicio: 18,
      duracionHoras: 2,
    },
  ];

  private siguienteReservaId = 2;

  listarCanchas(deporte?: string): Cancha[] {
    if (!deporte) {
      return this.canchas;
    }
    const filtro = deporte.toLowerCase().trim();
    return this.canchas.filter((c) => c.deporte.toLowerCase() === filtro);
  }

  obtenerCancha(id: number): Cancha {
    const cancha = this.canchas.find((c) => c.id === id);
    if (!cancha) {
      throw new NotFoundException(`La cancha con id ${id} no existe`);
    }
    return cancha;
  }

  listarReservasPorCancha(canchaId: number, fecha?: string): Reserva[] {
    this.obtenerCancha(canchaId);

    let resultado = this.reservas.filter((r) => r.canchaId === canchaId);
    if (fecha) {
      resultado = resultado.filter((r) => r.fecha === fecha);
    }
    return resultado;
  }

  private hayCruceHorario(
    canchaId: number,
    fecha: string,
    horaInicio: number,
    duracionHoras: number,
    excluirReservaId?: number,
  ): boolean {
    const nuevoInicio = horaInicio;
    const nuevoFin = horaInicio + duracionHoras;

    return this.reservas.some((r) => {
      if (r.canchaId !== canchaId || r.fecha !== fecha) return false;
      if (excluirReservaId && r.id === excluirReservaId) return false;

      const existenteInicio = r.horaInicio;
      const existenteFin = r.horaInicio + r.duracionHoras;

      return nuevoInicio < existenteFin && nuevoFin > existenteInicio;
    });
  }

  crearReserva(
    canchaId: number,
    datos: {
      nombreCliente: string;
      fecha: string;
      horaInicio: number;
      duracionHoras: number;
    },
  ): Reserva {
    this.obtenerCancha(canchaId);

    if (
      !datos.nombreCliente ||
      !datos.fecha ||
      datos.horaInicio === undefined ||
      !datos.duracionHoras ||
      datos.duracionHoras <= 0
    ) {
      throw new BadRequestException(
        'Datos incompletos o inválidos para crear la reserva',
      );
    }

    if (
      this.hayCruceHorario(
        canchaId,
        datos.fecha,
        datos.horaInicio,
        datos.duracionHoras,
      )
    ) {
      throw new ConflictException(
        `La cancha ${canchaId} ya está ocupada en ese horario el ${datos.fecha}`,
      );
    }

    const nuevaReserva: Reserva = {
      id: this.siguienteReservaId++,
      canchaId,
      nombreCliente: datos.nombreCliente,
      fecha: datos.fecha,
      horaInicio: datos.horaInicio,
      duracionHoras: datos.duracionHoras,
    };

    this.reservas.push(nuevaReserva);
    return nuevaReserva;
  }

  obtenerReserva(id: number): Reserva {
    const reserva = this.reservas.find((r) => r.id === id);
    if (!reserva) {
      throw new NotFoundException(`La reserva con id ${id} no existe`);
    }
    return reserva;
  }

  actualizarHoraReserva(id: number, nuevaHoraInicio: number): Reserva {
    const reserva = this.obtenerReserva(id);

    if (
      nuevaHoraInicio === undefined ||
      typeof nuevaHoraInicio !== 'number' ||
      nuevaHoraInicio < 0 ||
      nuevaHoraInicio > 23
    ) {
      throw new BadRequestException('La hora de inicio debe ser un número válido (0-23)');
    }

    if (
      this.hayCruceHorario(
        reserva.canchaId,
        reserva.fecha,
        nuevaHoraInicio,
        reserva.duracionHoras,
        reserva.id,
      )
    ) {
      throw new ConflictException(
        `No se puede mover a las ${nuevaHoraInicio}:00 porque el horario ya está ocupado`,
      );
    }

    reserva.horaInicio = nuevaHoraInicio;
    return reserva;
  }

  cancelarReserva(id: number): void {
    const indice = this.reservas.findIndex((r) => r.id === id);
    if (indice === -1) {
      throw new NotFoundException(`La reserva con id ${id} no existe`);
    }
    this.reservas.splice(indice, 1);
  }
}