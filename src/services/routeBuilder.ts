// Сервис для построения мультимодальных маршрутов со всеми видами транспорта
import type {
  Route,
  Stop,
  Flight,
  MultimodalRoute,
  RouteSegment,
  TransportType,
  Hotel,
} from '../types'
import { generateRouteOption } from '../data/mockData'
import { getRoutePrice } from './pricing'

// Расчет цены страховки на опоздание
function calculateInsurancePrice(segmentPrice: number): number {
  // Страховка = 5% от стоимости билета
  const insurancePercent = 0.05
  return Math.round(segmentPrice * insurancePercent)
}

// Генерация отеля в городе назначения
function generateHotel(cityName: string, cityKey: string): Hotel {
  const hotelNames = [
    'Гранд Отель',
    'Плаза Отель',
    'Центральный Отель',
    'Премиум Отель',
    'Комфорт Отель',
  ]
  const randomName = hotelNames[Math.floor(Math.random() * hotelNames.length)]
  const basePrice = 2000 + Math.floor(Math.random() * 3000) // 2000-5000 за ночь

  return {
    id: `hotel-${cityKey}`,
    name: `${randomName} ${cityName}`,
    city: cityName,
    address: `${cityName}, ул. Центральная, д. ${Math.floor(Math.random() * 100)}`,
    pricePerNight: basePrice,
    rating: 4 + Math.random(), // 4.0-5.0
    amenities: ['Wi-Fi', 'Завтрак', 'Парковка', 'Кондиционер'],
  }
}

// Построение маршрута с комбинацией всех видов транспорта
export async function buildMultimodalRoute(
  originStop: Stop,
  destStop: Stop,
  _date: string,
  flights: Flight[],
  routes: Route[],
  stops: Stop[]
): Promise<MultimodalRoute[]> {
  const multimodalRoutes: MultimodalRoute[] = []

  // ПРИОРИТЕТ: Сначала создаем комбинированные маршруты со всеми видами транспорта
  // Затем добавляем прямые маршруты (они тоже мультимодальные с отелем)

  // 1. Сначала создаем комбинированные маршруты (автобус -> поезд -> самолет)
  // 2. Затем маршруты с пересадками (комбинация разных видов транспорта)
  const intermediateStops = stops.filter(
    s => s.Ref_Key !== originStop.Ref_Key && s.Ref_Key !== destStop.Ref_Key
  )

  // Маршруты с одной пересадкой (комбинация разных видов транспорта)
  for (const intermediateStop of intermediateStops) {
    // Первый сегмент: origin -> intermediate
    const firstRoutes = routes.filter(
      r =>
        r.ОстановкаОтправления === originStop.Ref_Key &&
        r.ОстановкаНазначения === intermediateStop.Ref_Key
    )

    // Второй сегмент: intermediate -> destination
    const secondRoutes = routes.filter(
      r =>
        r.ОстановкаОтправления === intermediateStop.Ref_Key &&
        r.ОстановкаНазначения === destStop.Ref_Key
    )

    for (const firstRoute of firstRoutes) {
      for (const secondRoute of secondRoutes) {
        const firstFlights = flights.filter(f => f.Маршрут_Key === firstRoute.Ref_Key)
        const secondFlights = flights.filter(f => f.Маршрут_Key === secondRoute.Ref_Key)

        for (const firstFlight of firstFlights) {
          for (const secondFlight of secondFlights) {
            // Проверяем что второй рейс отправляется после прибытия первого
            const firstArrival = firstFlight.ВремяПрибытия || ''
            const secondDeparture = secondFlight.ВремяОтправления || ''

            if (firstArrival < secondDeparture) {
              const firstOption = generateRouteOption(firstFlight)
              const secondOption = generateRouteOption(secondFlight)

              const firstTransportType = (firstFlight.ТипТранспорта as TransportType) || 'bus'
              const secondTransportType = (secondFlight.ТипТранспорта as TransportType) || 'bus'

              // Используем реальные цены
              const firstRealPrice = getRoutePrice(
                firstTransportType,
                originStop.Description || '',
                intermediateStop.Description || '',
                firstOption.price
              )
              const secondRealPrice = getRoutePrice(
                secondTransportType,
                intermediateStop.Description || '',
                destStop.Description || '',
                secondOption.price
              )

              const firstSegment: RouteSegment = {
                id: firstFlight.Ref_Key,
                transportType: firstTransportType,
                origin: originStop.Description || '',
                destination: intermediateStop.Description || '',
                originKey: originStop.Ref_Key,
                destKey: intermediateStop.Ref_Key,
                departureTime: firstFlight.ВремяОтправления || '',
                arrivalTime: firstFlight.ВремяПрибытия || '',
                duration: firstOption.duration,
                price: firstRealPrice,
                routeNumber: firstOption.routeNumber,
                flightKey: firstFlight.Ref_Key,
                routeKey: firstRoute.Ref_Key,
                availableSeats: firstOption.availableSeats,
                insurancePrice: calculateInsurancePrice(firstRealPrice),
              }

              const secondSegment: RouteSegment = {
                id: secondFlight.Ref_Key,
                transportType: secondTransportType,
                origin: intermediateStop.Description || '',
                destination: destStop.Description || '',
                originKey: intermediateStop.Ref_Key,
                destKey: destStop.Ref_Key,
                departureTime: secondFlight.ВремяОтправления || '',
                arrivalTime: secondFlight.ВремяПрибытия || '',
                duration: secondOption.duration,
                price: secondRealPrice,
                routeNumber: secondOption.routeNumber,
                flightKey: secondFlight.Ref_Key,
                routeKey: secondRoute.Ref_Key,
                availableSeats: secondOption.availableSeats,
                insurancePrice: calculateInsurancePrice(secondRealPrice),
              }

              // Расчет времени пересадки
              const transferDuration = calculateTransferTime(firstArrival, secondDeparture)
              // Такси нужно если время пересадки > 2 часов
              const needsTaxi = transferDuration > 120
              const taxiPrice = needsTaxi ? 500 : 0

              // Генерируем отель в конечном пункте
              const hotel = generateHotel(
                destStop.Description?.split(',')[0] || destStop.Description || '',
                destStop.Ref_Key
              )
              const hotelPrice = hotel.pricePerNight

              const totalPrice =
                firstSegment.price +
                secondSegment.price +
                (firstSegment.insurancePrice || 0) +
                (secondSegment.insurancePrice || 0) +
                taxiPrice +
                hotelPrice

              multimodalRoutes.push({
                id: `route-${firstFlight.Ref_Key}-${secondFlight.Ref_Key}`,
                segments: [firstSegment, secondSegment],
                totalDuration: firstSegment.duration + secondSegment.duration + transferDuration,
                totalPrice,
                transfers: 1,
                priceBreakdown: {
                  tickets: firstSegment.price + secondSegment.price,
                  taxi: taxiPrice,
                  insurance:
                    (firstSegment.insurancePrice || 0) + (secondSegment.insurancePrice || 0),
                  hotel: hotelPrice,
                  total: totalPrice,
                },
                transferTimes: [
                  {
                    from: intermediateStop.Description || '',
                    to: intermediateStop.Description || '',
                    duration: transferDuration,
                    taxiNeeded: needsTaxi,
                    taxiPrice: taxiPrice > 0 ? taxiPrice : undefined,
                  },
                ],
                hotel,
              })
            }
          }
        }
      }
    }
  }

  // Создаем специальные маршруты с комбинацией всех видов транспорта (до 3-4 сегментов)
  // Это создаст маршруты типа: автобус -> поезд -> самолет -> такси
  const transportTypes: TransportType[] = ['bus', 'train', 'plane', 'ship']

  // Находим маршруты с разными видами транспорта
  const routesByType = new Map<TransportType, Route[]>()
  transportTypes.forEach(type => {
    routesByType.set(
      type,
      routes.filter(r => {
        const routeFlights = flights.filter(f => f.Маршрут_Key === r.Ref_Key)
        return routeFlights.some(f => f.ТипТранспорта === type)
      })
    )
  })

  // Создаем комбинированные маршруты (автобус -> поезд -> самолет)
  if (
    routesByType.get('bus')?.length &&
    routesByType.get('train')?.length &&
    routesByType.get('plane')?.length
  ) {
    // Берем все доступные маршруты каждого типа для создания комбинаций
    const busRoutes = routesByType.get('bus') || []
    const trainRoutes = routesByType.get('train') || []
    const planeRoutes = routesByType.get('plane') || []

    // Создаем комбинации: автобус -> поезд -> самолет (приоритет)
    // Упрощенная логика: ищем любые маршруты которые можно соединить
    for (const busRoute of busRoutes) {
      // Автобус должен начинаться от origin
      if (busRoute.ОстановкаОтправления !== originStop.Ref_Key) continue

      const busDestStop = stops.find(s => s.Ref_Key === busRoute.ОстановкаНазначения)
      if (!busDestStop) continue

      for (const trainRoute of trainRoutes) {
        // Поезд должен начинаться от остановки автобуса (или из того же города)
        const trainOriginStop = stops.find(s => s.Ref_Key === trainRoute.ОстановкаОтправления)
        if (!trainOriginStop) continue

        // Проверяем что города совпадают
        const busDestCity = busDestStop.Description?.split(',')[0]?.trim()
        const trainOriginCity = trainOriginStop.Description?.split(',')[0]?.trim()

        if (busDestCity && trainOriginCity && busDestCity !== trainOriginCity) continue

        const trainDestStop = stops.find(s => s.Ref_Key === trainRoute.ОстановкаНазначения)
        if (!trainDestStop) continue

        for (const planeRoute of planeRoutes) {
          // Самолет должен идти от остановки поезда (или из того же города) и в destination
          const planeOriginStop = stops.find(s => s.Ref_Key === planeRoute.ОстановкаОтправления)
          if (!planeOriginStop) continue

          const trainDestCity = trainDestStop.Description?.split(',')[0]?.trim()
          const planeOriginCity = planeOriginStop.Description?.split(',')[0]?.trim()

          if (trainDestCity && planeOriginCity && trainDestCity !== planeOriginCity) continue
          if (planeRoute.ОстановкаНазначения !== destStop.Ref_Key) continue

          // Находим рейсы для каждого сегмента
          const busFlights = flights.filter(f => f.Маршрут_Key === busRoute.Ref_Key)
          const trainFlights = flights.filter(f => f.Маршрут_Key === trainRoute.Ref_Key)
          const planeFlights = flights.filter(f => f.Маршрут_Key === planeRoute.Ref_Key)

          if (busFlights.length && trainFlights.length && planeFlights.length) {
            const busFlight = busFlights[0]
            const trainFlight = trainFlights[0]
            const planeFlight = planeFlights[0]

            // Проверяем времена
            if (
              busFlight.ВремяПрибытия &&
              trainFlight.ВремяОтправления &&
              trainFlight.ВремяПрибытия &&
              planeFlight.ВремяОтправления &&
              busFlight.ВремяПрибытия < trainFlight.ВремяОтправления &&
              trainFlight.ВремяПрибытия < planeFlight.ВремяОтправления
            ) {
              const busStop = stops.find(s => s.Ref_Key === busRoute.ОстановкаНазначения)
              const trainStop = stops.find(s => s.Ref_Key === trainRoute.ОстановкаНазначения)

              const busOption = generateRouteOption(busFlight)
              const trainOption = generateRouteOption(trainFlight)
              const planeOption = generateRouteOption(planeFlight)

              const busStopKey = busRoute.ОстановкаНазначения || ''
              const trainStopKey = trainRoute.ОстановкаНазначения || ''

              // Используем реальные цены
              const busRealPrice = getRoutePrice(
                'bus',
                originStop.Description || '',
                busStop?.Description || '',
                busOption.price
              )
              const trainRealPrice = getRoutePrice(
                'train',
                busStop?.Description || '',
                trainStop?.Description || '',
                trainOption.price
              )
              const planeRealPrice = getRoutePrice(
                'plane',
                trainStop?.Description || '',
                destStop.Description || '',
                planeOption.price
              )

              const segments: RouteSegment[] = [
                {
                  id: busFlight.Ref_Key,
                  transportType: 'bus',
                  origin: originStop.Description || '',
                  destination: busStop?.Description || '',
                  originKey: originStop.Ref_Key,
                  destKey: busStopKey,
                  departureTime: busFlight.ВремяОтправления || '',
                  arrivalTime: busFlight.ВремяПрибытия || '',
                  duration: busOption.duration,
                  price: busRealPrice,
                  routeNumber: busOption.routeNumber,
                  flightKey: busFlight.Ref_Key,
                  routeKey: busRoute.Ref_Key,
                  availableSeats: busOption.availableSeats,
                  insurancePrice: calculateInsurancePrice(busRealPrice),
                },
                {
                  id: trainFlight.Ref_Key,
                  transportType: 'train',
                  origin: busStop?.Description || '',
                  destination: trainStop?.Description || '',
                  originKey: busStopKey,
                  destKey: trainStopKey,
                  departureTime: trainFlight.ВремяОтправления || '',
                  arrivalTime: trainFlight.ВремяПрибытия || '',
                  duration: trainOption.duration,
                  price: trainRealPrice,
                  routeNumber: trainOption.routeNumber,
                  flightKey: trainFlight.Ref_Key,
                  routeKey: trainRoute.Ref_Key,
                  availableSeats: trainOption.availableSeats,
                  insurancePrice: calculateInsurancePrice(trainRealPrice),
                },
                {
                  id: planeFlight.Ref_Key,
                  transportType: 'plane',
                  origin: trainStop?.Description || '',
                  destination: destStop.Description || '',
                  originKey: trainStopKey,
                  destKey: destStop.Ref_Key,
                  departureTime: planeFlight.ВремяОтправления || '',
                  arrivalTime: planeFlight.ВремяПрибытия || '',
                  duration: planeOption.duration,
                  price: planeRealPrice,
                  routeNumber: planeOption.routeNumber,
                  flightKey: planeFlight.Ref_Key,
                  routeKey: planeRoute.Ref_Key,
                  availableSeats: planeOption.availableSeats,
                  insurancePrice: calculateInsurancePrice(planeRealPrice),
                },
              ]

              // Добавляем такси для пересадок
              const transfer1Duration = calculateTransferTime(
                busFlight.ВремяПрибытия || '',
                trainFlight.ВремяОтправления || ''
              )
              const transfer2Duration = calculateTransferTime(
                trainFlight.ВремяПрибытия || '',
                planeFlight.ВремяОтправления || ''
              )
              const taxi1Price = transfer1Duration > 120 ? 500 : 0
              const taxi2Price = transfer2Duration > 120 ? 500 : 0
              const totalTaxiPrice = taxi1Price + taxi2Price

              // Генерируем отель
              const hotel = generateHotel(
                destStop.Description?.split(',')[0] || destStop.Description || '',
                destStop.Ref_Key
              )

              const totalPrice =
                segments.reduce((sum, s) => sum + s.price + (s.insurancePrice || 0), 0) +
                totalTaxiPrice +
                hotel.pricePerNight

              multimodalRoutes.push({
                id: `route-combo-${busFlight.Ref_Key}-${trainFlight.Ref_Key}-${planeFlight.Ref_Key}`,
                segments,
                totalDuration:
                  segments.reduce((sum, s) => sum + s.duration, 0) +
                  transfer1Duration +
                  transfer2Duration,
                totalPrice,
                transfers: 2,
                priceBreakdown: {
                  tickets: segments.reduce((sum, s) => sum + s.price, 0),
                  taxi: totalTaxiPrice,
                  insurance: segments.reduce((sum, s) => sum + (s.insurancePrice || 0), 0),
                  hotel: hotel.pricePerNight,
                  total: totalPrice,
                },
                transferTimes: [
                  {
                    from: busStop?.Description || '',
                    to: busStop?.Description || '',
                    duration: transfer1Duration,
                    taxiNeeded: transfer1Duration > 120,
                    taxiPrice: taxi1Price > 0 ? taxi1Price : undefined,
                  },
                  {
                    from: trainStop?.Description || '',
                    to: trainStop?.Description || '',
                    duration: transfer2Duration,
                    taxiNeeded: transfer2Duration > 120,
                    taxiPrice: taxi2Price > 0 ? taxi2Price : undefined,
                  },
                ],
                hotel,
              })
            }
          }
        }
      }
    }
  }

  // Всегда добавляем прямые маршруты (они тоже должны быть мультимодальными с отелем)
  // Но приоритет комбинированным
  const directRoutes = routes.filter(
    r => r.ОстановкаОтправления === originStop.Ref_Key && r.ОстановкаНазначения === destStop.Ref_Key
  )

  for (const route of directRoutes) {
    const routeFlights = flights.filter(f => f.Маршрут_Key === route.Ref_Key)
    for (const flight of routeFlights) {
      const routeOption = generateRouteOption(flight)
      const transportType = (flight.ТипТранспорта as TransportType) || 'bus'
      // Используем реальные цены
      const realPrice = getRoutePrice(
        transportType,
        originStop.Description || '',
        destStop.Description || '',
        routeOption.price
      )

      const segment: RouteSegment = {
        id: flight.Ref_Key,
        transportType,
        origin: originStop.Description || '',
        destination: destStop.Description || '',
        originKey: originStop.Ref_Key,
        destKey: destStop.Ref_Key,
        departureTime: flight.ВремяОтправления || '',
        arrivalTime: flight.ВремяПрибытия || '',
        duration: routeOption.duration,
        price: realPrice,
        routeNumber: routeOption.routeNumber,
        flightKey: flight.Ref_Key,
        routeKey: route.Ref_Key,
        availableSeats: routeOption.availableSeats,
        insurancePrice: calculateInsurancePrice(realPrice),
      }

      const insurancePrice = segment.insurancePrice || 0
      const hotel = generateHotel(
        destStop.Description?.split(',')[0] || destStop.Description || '',
        destStop.Ref_Key
      )
      const hotelPrice = hotel.pricePerNight

      const totalPrice = segment.price + insurancePrice + hotelPrice

      multimodalRoutes.push({
        id: `route-${flight.Ref_Key}`,
        segments: [segment],
        totalDuration: segment.duration,
        totalPrice,
        transfers: 0,
        priceBreakdown: {
          tickets: segment.price,
          taxi: 0,
          insurance: insurancePrice,
          hotel: hotelPrice,
          total: totalPrice,
        },
        transferTimes: [],
        hotel,
      })
    }
  }

  // Сортируем: сначала комбинированные (с несколькими сегментами), потом по цене
  return multimodalRoutes.sort((a, b) => {
    // Приоритет маршрутам с большим количеством сегментов (комбинированные)
    if (a.segments.length !== b.segments.length) {
      return b.segments.length - a.segments.length
    }
    if (a.totalPrice !== b.totalPrice) return a.totalPrice - b.totalPrice
    return a.totalDuration - b.totalDuration
  })
}

// Расчет времени пересадки
function calculateTransferTime(arrival: string, departure: string): number {
  const [arrHour, arrMin] = arrival.split(':').map(Number)
  const [depHour, depMin] = departure.split(':').map(Number)
  const arrivalMinutes = arrHour * 60 + arrMin
  const departureMinutes = depHour * 60 + depMin
  return departureMinutes - arrivalMinutes
}
