// Моковые данные на основе структуры OData из инструкции
import type {
  Route,
  Stop,
  Flight,
  Tariff,
  FlightTariff,
  Benefit,
  Fee,
  SeatOccupancy,
  RouteOption,
  TransportType,
} from '../types'

// Остановки (города) - расширенный список
export const mockStops: Stop[] = [
  {
    Ref_Key: 'stop-001',
    DataVersion: '1',
    DeletionMark: false,
    Code: 'MSK',
    Description: 'Москва',
    НаименованиеПолное: 'Москва, Центральный вокзал',
    Широта: 55.7558,
    Долгота: 37.6173,
  },
  {
    Ref_Key: 'stop-002',
    DataVersion: '1',
    DeletionMark: false,
    Code: 'YKT',
    Description: 'Якутск',
    НаименованиеПолное: 'Якутск, Вокзал',
    Широта: 62.0278,
    Долгота: 129.7317,
  },
  {
    Ref_Key: 'stop-003',
    DataVersion: '1',
    DeletionMark: false,
    Code: 'OLK',
    Description: 'Олекминск',
    НаименованиеПолное: 'Олекминск, Вокзал',
    Широта: 60.3744,
    Долгота: 120.4264,
  },
  {
    Ref_Key: 'stop-004',
    DataVersion: '1',
    DeletionMark: false,
    Code: 'SPB',
    Description: 'Санкт-Петербург',
    НаименованиеПолное: 'Санкт-Петербург, Вокзал',
    Широта: 59.9343,
    Долгота: 30.3351,
  },
  {
    Ref_Key: 'stop-005',
    DataVersion: '1',
    DeletionMark: false,
    Code: 'NSK',
    Description: 'Новосибирск',
    НаименованиеПолное: 'Новосибирск, Вокзал',
    Широта: 55.0084,
    Долгота: 82.9357,
  },
  {
    Ref_Key: 'stop-006',
    DataVersion: '1',
    DeletionMark: false,
    Code: 'IRK',
    Description: 'Иркутск',
    НаименованиеПолное: 'Иркутск, Вокзал',
    Широта: 52.2864,
    Долгота: 104.2807,
  },
  {
    Ref_Key: 'stop-007',
    DataVersion: '1',
    DeletionMark: false,
    Code: 'KHV',
    Description: 'Хабаровск',
    НаименованиеПолное: 'Хабаровск, Вокзал',
    Широта: 48.4802,
    Долгота: 135.0719,
  },
  {
    Ref_Key: 'stop-008',
    DataVersion: '1',
    DeletionMark: false,
    Code: 'VLD',
    Description: 'Владивосток',
    НаименованиеПолное: 'Владивосток, Вокзал',
    Широта: 43.1155,
    Долгота: 131.8855,
  },
  {
    Ref_Key: 'stop-009',
    DataVersion: '1',
    DeletionMark: false,
    Code: 'EKB',
    Description: 'Екатеринбург',
    НаименованиеПолное: 'Екатеринбург, Вокзал',
    Широта: 56.8431,
    Долгота: 60.6454,
  },
  {
    Ref_Key: 'stop-010',
    DataVersion: '1',
    DeletionMark: false,
    Code: 'KZN',
    Description: 'Казань',
    НаименованиеПолное: 'Казань, Вокзал',
    Широта: 55.8304,
    Долгота: 49.0661,
  },
]

// Маршруты с разными типами транспорта
export const mockRoutes: Route[] = [
  // Автобусные маршруты
  {
    Ref_Key: 'route-001',
    DataVersion: '1',
    DeletionMark: false,
    Code: 'MSK-YKT-BUS',
    Description: 'Москва - Якутск (Автобус)',
    Маршрут_Key: 'route-001',
    ОстановкаОтправления: 'stop-001',
    ОстановкаНазначения: 'stop-002',
  },
  {
    Ref_Key: 'route-002',
    DataVersion: '1',
    DeletionMark: false,
    Code: 'YKT-OLK-BUS',
    Description: 'Якутск - Олекминск (Автобус)',
    Маршрут_Key: 'route-002',
    ОстановкаОтправления: 'stop-002',
    ОстановкаНазначения: 'stop-003',
  },
  // Железнодорожные маршруты
  {
    Ref_Key: 'route-003',
    DataVersion: '1',
    DeletionMark: false,
    Code: 'MSK-SPB-TRAIN',
    Description: 'Москва - Санкт-Петербург (Поезд)',
    Маршрут_Key: 'route-003',
    ОстановкаОтправления: 'stop-001',
    ОстановкаНазначения: 'stop-004',
  },
  {
    Ref_Key: 'route-004',
    DataVersion: '1',
    DeletionMark: false,
    Code: 'MSK-NSK-TRAIN',
    Description: 'Москва - Новосибирск (Поезд)',
    Маршрут_Key: 'route-004',
    ОстановкаОтправления: 'stop-001',
    ОстановкаНазначения: 'stop-005',
  },
  {
    Ref_Key: 'route-005',
    DataVersion: '1',
    DeletionMark: false,
    Code: 'NSK-IRK-TRAIN',
    Description: 'Новосибирск - Иркутск (Поезд)',
    Маршрут_Key: 'route-005',
    ОстановкаОтправления: 'stop-005',
    ОстановкаНазначения: 'stop-006',
  },
  // Авиамаршруты
  {
    Ref_Key: 'route-006',
    DataVersion: '1',
    DeletionMark: false,
    Code: 'MSK-YKT-PLANE',
    Description: 'Москва - Якутск (Самолет)',
    Маршрут_Key: 'route-006',
    ОстановкаОтправления: 'stop-001',
    ОстановкаНазначения: 'stop-002',
  },
  {
    Ref_Key: 'route-007',
    DataVersion: '1',
    DeletionMark: false,
    Code: 'IRK-KHV-PLANE',
    Description: 'Иркутск - Хабаровск (Самолет)',
    Маршрут_Key: 'route-007',
    ОстановкаОтправления: 'stop-006',
    ОстановкаНазначения: 'stop-007',
  },
  {
    Ref_Key: 'route-008',
    DataVersion: '1',
    DeletionMark: false,
    Code: 'KHV-VLD-PLANE',
    Description: 'Хабаровск - Владивосток (Самолет)',
    Маршрут_Key: 'route-008',
    ОстановкаОтправления: 'stop-007',
    ОстановкаНазначения: 'stop-008',
  },
  // Речные маршруты
  {
    Ref_Key: 'route-009',
    DataVersion: '1',
    DeletionMark: false,
    Code: 'YKT-OLK-SHIP',
    Description: 'Якутск - Олекминск (Речной)',
    Маршрут_Key: 'route-009',
    ОстановкаОтправления: 'stop-002',
    ОстановкаНазначения: 'stop-003',
  },
  // Такси
  {
    Ref_Key: 'route-010',
    DataVersion: '1',
    DeletionMark: false,
    Code: 'MSK-SPB-TAXI',
    Description: 'Москва - Санкт-Петербург (Такси)',
    Маршрут_Key: 'route-010',
    ОстановкаОтправления: 'stop-001',
    ОстановкаНазначения: 'stop-004',
  },
]

// Тарифы с разными ценами для разных типов транспорта
export const mockTariffs: Tariff[] = [
  {
    Ref_Key: 'tariff-001',
    DataVersion: '1',
    DeletionMark: false,
    Code: 'STANDARD',
    Description: 'Стандартный',
    ТарифнаяСетка_Key: 'grid-001',
    Цена: 3500,
  },
  {
    Ref_Key: 'tariff-002',
    DataVersion: '1',
    DeletionMark: false,
    Code: 'COMFORT',
    Description: 'Комфорт',
    ТарифнаяСетка_Key: 'grid-002',
    Цена: 5500,
  },
  {
    Ref_Key: 'tariff-003',
    DataVersion: '1',
    DeletionMark: false,
    Code: 'BUSINESS',
    Description: 'Бизнес',
    ТарифнаяСетка_Key: 'grid-003',
    Цена: 8500,
  },
  {
    Ref_Key: 'tariff-004',
    DataVersion: '1',
    DeletionMark: false,
    Code: 'ECONOMY',
    Description: 'Эконом',
    ТарифнаяСетка_Key: 'grid-001',
    Цена: 2500,
  },
]

// Льготы
export const mockBenefits: Benefit[] = [
  {
    Ref_Key: 'benefit-001',
    DataVersion: '1',
    DeletionMark: false,
    Code: 'CHILD',
    Description: 'Детский (до 12 лет)',
    ПроцентСкидки: 50,
  },
  {
    Ref_Key: 'benefit-002',
    DataVersion: '1',
    DeletionMark: false,
    Code: 'STUDENT',
    Description: 'Студенческий',
    ПроцентСкидки: 25,
  },
  {
    Ref_Key: 'benefit-003',
    DataVersion: '1',
    DeletionMark: false,
    Code: 'PENSIONER',
    Description: 'Пенсионный',
    ПроцентСкидки: 30,
  },
  {
    Ref_Key: 'benefit-004',
    DataVersion: '1',
    DeletionMark: false,
    Code: 'DISABLED',
    Description: 'Инвалидность',
    ПроцентСкидки: 50,
  },
]

// Сборы
export const mockFees: Fee[] = [
  {
    Ref_Key: 'fee-001',
    DataVersion: '1',
    DeletionMark: false,
    Code: 'BAGGAGE',
    Description: 'Багаж (до 20 кг)',
    Сумма: 500,
  },
  {
    Ref_Key: 'fee-002',
    DataVersion: '1',
    DeletionMark: false,
    Code: 'EXTRA_BAGGAGE',
    Description: 'Дополнительный багаж',
    Сумма: 1000,
  },
  {
    Ref_Key: 'fee-003',
    DataVersion: '1',
    DeletionMark: false,
    Code: 'INSURANCE',
    Description: 'Страховка',
    Сумма: 300,
  },
]

// Определение типа транспорта по коду маршрута
function getTransportType(routeCode: string): TransportType {
  if (routeCode.includes('BUS')) return 'bus'
  if (routeCode.includes('TRAIN')) return 'train'
  if (routeCode.includes('PLANE')) return 'plane'
  if (routeCode.includes('SHIP')) return 'ship'
  if (routeCode.includes('TAXI')) return 'taxi'
  return 'bus' // по умолчанию
}

// Генерация рейсов на основе маршрутов
function generateFlightsForDate(date: string): Flight[] {
  const flights: Flight[] = []

  mockRoutes.forEach(route => {
    const transportType = getTransportType(route.Code)
    const basePrice =
      transportType === 'plane'
        ? 8000
        : transportType === 'train'
        ? 4000
        : transportType === 'ship'
        ? 3000
        : transportType === 'taxi'
        ? 12000
        : 3500

    // Генерируем несколько рейсов в день для каждого маршрута
    for (let i = 0; i < 3; i++) {
      const departureHour = 6 + i * 6 // 06:00, 12:00, 18:00
      const departureTime = `${departureHour.toString().padStart(2, '0')}:00`
      const arrivalHour = departureHour + Math.floor(Math.random() * 8) + 4
      const arrivalTime = `${arrivalHour.toString().padStart(2, '0')}:${Math.floor(
        Math.random() * 60
      )
        .toString()
        .padStart(2, '0')}`

      flights.push({
        Ref_Key: `flight-${route.Ref_Key}-${i}-${date}`,
        DataVersion: '1',
        DeletionMark: false,
        Date: date,
        Number: `FL-${route.Code}-${i + 1}`,
        Рейс_Key: `flight-${route.Ref_Key}-${i}-${date}`,
        Маршрут_Key: route.Ref_Key,
        ВремяОтправления: departureTime,
        ВремяПрибытия: arrivalTime,
        НомерРейса: `FL-${route.Code}-${i + 1}`,
        ТипТранспорта: transportType,
      })
    }
  })

  return flights
}

// Генерация тарифов рейсов
function generateFlightTariffs(flightKey: string, date: string): FlightTariff[] {
  return mockTariffs.map(tariff => ({
    Period: `${date}T00:00:00`,
    Рейс_Key: flightKey,
    Тариф_Key: tariff.Ref_Key,
    Цена: tariff.Цена || 0,
    ДатаНачала: date,
    ДатаОкончания: date,
  }))
}

// Генерация занятости мест
function generateSeatOccupancy(flightKey: string, totalSeats: number = 45): SeatOccupancy[] {
  const occupied = Math.floor(Math.random() * totalSeats * 0.6) // 60% занято
  const seats: SeatOccupancy[] = []

  for (let i = 1; i <= totalSeats; i++) {
    seats.push({
      Period: new Date().toISOString(),
      Рейс_Key: flightKey,
      Место: i.toString(),
      Занято: i <= occupied,
      Билет_Key: i <= occupied ? `ticket-${flightKey}-${i}` : undefined,
    })
  }

  return seats
}

// Экспорт функций для использования
export function getMockFlightsByDate(startDate: string, endDate: string): Flight[] {
  const flights: Flight[] = []
  const start = new Date(startDate)
  const end = new Date(endDate)

  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const dateStr = d.toISOString().split('T')[0]
    flights.push(...generateFlightsForDate(dateStr))
  }

  return flights
}

export function getMockFlightTariffs(
  flightKey: string,
  startDate: string,
  _endDate: string
): FlightTariff[] {
  return generateFlightTariffs(flightKey, startDate)
}

export function getMockSeatOccupancy(flightKey: string): SeatOccupancy[] {
  return generateSeatOccupancy(flightKey)
}

// Генерация RouteOption из Flight
export function generateRouteOption(flight: Flight): RouteOption {
  const route = mockRoutes.find(r => r.Ref_Key === flight.Маршрут_Key)
  const originStop = mockStops.find(s => s.Ref_Key === route?.ОстановкаОтправления)
  const destStop = mockStops.find(s => s.Ref_Key === route?.ОстановкаНазначения)

  const transportType: TransportType =
    (flight.ТипТранспорта as TransportType) || getTransportType(route?.Code || '')

  const tariffs = generateFlightTariffs(flight.Ref_Key, flight.Date)
  // Базовая цена будет переопределена реальными ценами в routeBuilder
  const basePrice = tariffs[0]?.Цена || 3500
  const seatOccupancy = generateSeatOccupancy(flight.Ref_Key)
  const availableSeats = seatOccupancy.filter(s => !s.Занято).length

  let duration = 0
  if (flight.ВремяОтправления && flight.ВремяПрибытия) {
    const dep = new Date(`${flight.Date}T${flight.ВремяОтправления}`)
    const arr = new Date(`${flight.Date}T${flight.ВремяПрибытия}`)
    duration = Math.round((arr.getTime() - dep.getTime()) / (1000 * 60))
    if (duration < 0) duration += 24 * 60 // Обработка ночных рейсов
  }

  return {
    id: flight.Ref_Key,
    origin: originStop?.Description || 'Неизвестно',
    destination: destStop?.Description || 'Неизвестно',
    departureTime: flight.ВремяОтправления || '',
    arrivalTime: flight.ВремяПрибытия || '',
    duration,
    price: basePrice,
    availableSeats,
    routeNumber: flight.НомерРейса || flight.Number || '',
    transportType,
    flightKey: flight.Ref_Key,
    routeKey: route?.Ref_Key,
    originStopKey: originStop?.Ref_Key,
    destStopKey: destStop?.Ref_Key,
    tariff: mockTariffs[0],
    benefits: mockBenefits,
    fees: mockFees,
  }
}
