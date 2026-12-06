
export interface Cancha {
  id: number;
  nombre: string;
  deporte: string; // 'futbol' | 'voley' | 'basquet'
  precioPorHora: number;
}

export interface Reserva {
  id: number;
  canchaId: number;
  nombreCliente: string;
  fecha: string;       // Formato AAAA-MM-DD
  horaInicio: number;  // Entero entre 0 y 23 (ej: 18, 20)
  duracionHoras: number;
}