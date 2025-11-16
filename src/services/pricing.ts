// Сервис для расчета реальных цен на транспорт
import type { TransportType } from '../types'

// Реальные цены на авиабилеты (примерные, на основе Aviasales)
const AVIASALES_PRICES: Record<string, number> = {
  'Москва-Якутск': 15000,
  'Москва-Санкт-Петербург': 3000,
  'Москва-Новосибирск': 8000,
  'Москва-Иркутск': 12000,
  'Москва-Хабаровск': 18000,
  'Москва-Владивосток': 20000,
  'Новосибирск-Иркутск': 5000,
  'Иркутск-Хабаровск': 10000,
  'Хабаровск-Владивосток': 4000,
  'Якутск-Олекминск': 6000,
}

// Реальные цены на ЖД билеты (примерные, на основе РЖД)
const RZD_PRICES: Record<string, number> = {
  'Москва-Санкт-Петербург': 2500,
  'Москва-Новосибирск': 5000,
  'Москва-Иркутск': 8000,
  'Новосибирск-Иркутск': 3000,
  'Москва-Екатеринбург': 3500,
  'Москва-Казань': 2000,
}

// Реальные цены на автобусы (из предоставленных данных)
const BUS_PRICES: Record<string, number> = {
  'Москва-Якутск': 12000,
  'Якутск-Олекминск': 2500,
  'Москва-Санкт-Петербург': 1500,
  'Москва-Новосибирск': 4000,
}

// Реальные цены на речной транспорт
const SHIP_PRICES: Record<string, number> = {
  'Иркутск-Якутск': 8000,
  'Якутск-Олекминск': 3000,
  'Хабаровск-Владивосток': 5000,
}

// Расчет цены на основе типа транспорта и маршрута
export function calculateRealPrice(
  transportType: TransportType,
  origin: string,
  destination: string,
  basePrice?: number
): number {
  // Извлекаем название города (убираем "Вокзал" и т.д.)
  const originCity = origin.split(',')[0].trim()
  const destCity = destination.split(',')[0].trim()
  const routeKey = `${originCity}-${destCity}`

  switch (transportType) {
    case 'plane':
      return AVIASALES_PRICES[routeKey] || basePrice || 10000
    case 'train':
      return RZD_PRICES[routeKey] || basePrice || 3000
    case 'bus':
      return BUS_PRICES[routeKey] || basePrice || 2000
    case 'ship':
      return SHIP_PRICES[routeKey] || basePrice || 4000
    case 'taxi':
      // Такси рассчитывается по расстоянию
      return calculateTaxiPrice(originCity, destCity)
    default:
      return basePrice || 2000
  }
}

// Расчет цены такси по расстоянию между городами
function calculateTaxiPrice(origin: string, dest: string): number {
  // Упрощенный расчет: базовая стоимость + за км
  const basePrice = 200
  const pricePerKm = 15
  
  // Примерные расстояния между городами (в км)
  const distances: Record<string, number> = {
    'Москва-Якутск': 5000,
    'Москва-Санкт-Петербург': 650,
    'Москва-Новосибирск': 2800,
    'Новосибирск-Иркутск': 1800,
    'Иркутск-Хабаровск': 2500,
    'Хабаровск-Владивосток': 750,
  }

  const routeKey = `${origin}-${dest}`
  const distance = distances[routeKey] || 50 // По умолчанию 50км для пересадок
  return Math.round(basePrice + distance * pricePerKm)
}

// Получение цены для маршрута с учетом всех факторов
export function getRoutePrice(
  transportType: TransportType,
  origin: string,
  destination: string,
  basePrice?: number
): number {
  return calculateRealPrice(transportType, origin, destination, basePrice)
}

