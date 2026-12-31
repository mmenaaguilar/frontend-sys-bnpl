import { path } from '@core/utils/path';

export const SIMULATED_GATEWAY_ENDPOINTS = {
  charge: (code: string) => path`/simulated-gateway/charges/${code}`,
};

/** Cuántas veces avisa la pasarela a sys-bnpl. */
export const NOTICES = [
  { count: 1, label: 'Llega una vez' },
  { count: 3, label: 'Llega repetido 3 veces' },
  { count: 0, label: 'Se pierde (se confirma cuando vuelves)' },
];
