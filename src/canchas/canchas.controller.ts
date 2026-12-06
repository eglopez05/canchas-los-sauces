// src/canchas/canchas.controller.ts
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Query,
  Body,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';import { CanchasService } from './canchas.service';

@Controller()
export class CanchasController {
  constructor(private readonly canchasService: CanchasService) {}

  
  @Get('canchas')
  listarCanchas(@Query('deporte') deporte?: string) {
    return this.canchasService.listarCanchas(deporte);
  }

  
  @Get('canchas/:id')
  obtenerCancha(@Param('id', ParseIntPipe) id: number) {
    return this.canchasService.obtenerCancha(id);
  }

  
  @Get('canchas/:id/reservas')
  listarReservasPorCancha(
    @Param('id', ParseIntPipe) id: number,
    @Query('fecha') fecha?: string,
  ) {
    return this.canchasService.listarReservasPorCancha(id, fecha);
  }

 
  @Post('canchas/:id/reservas')
  crearReserva(
    @Param('id', ParseIntPipe) id: number,
    @Body()
    body: {
      nombreCliente: string;
      fecha: string;
      horaInicio: number;
      duracionHoras: number;
    },
    @Res({ passthrough: true }) res: Response,
  ) {
    const reservaCreada = this.canchasService.crearReserva(id, body);
    res.status(HttpStatus.CREATED);
    res.setHeader('Location', `/reservas/${reservaCreada.id}`);
    return reservaCreada;
  }

 
  @Get('reservas/:id')
  obtenerReserva(@Param('id', ParseIntPipe) id: number) {
    return this.canchasService.obtenerReserva(id);
  }

  
  @Patch('reservas/:id')
  actualizarHoraReserva(
    @Param('id', ParseIntPipe) id: number,
    @Body('horaInicio') horaInicio: number,
  ) {
    return this.canchasService.actualizarHoraReserva(id, horaInicio);
  }

  
  @Delete('reservas/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  cancelarReserva(@Param('id', ParseIntPipe) id: number) {
    this.canchasService.cancelarReserva(id);
  }
}