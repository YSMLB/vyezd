export interface Car {
  id: string
  driver: string
  model: string
  seats: number // passenger seats, in addition to the driver
  trunk: number // number of standard bags
  consumption: number // litres per 100 km
  active: boolean
}
export interface Bag { id: string; name: string; size: 1 | 2 }
export interface Trip {
  id: string
  title: string
  origin: string
  destination: string
  km: number // full itinerary, including the return leg when applicable
  fuel: number
  passengers: string[]
  cars: Car[]
  bags: Bag[]
}
export function key() { return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8) }

export function makeTrip(): Trip {
  return { id: key(), title: '', origin: '', destination: '', km: 0, fuel: 0, passengers: [], cars: [], bags: [] }
}
export function example(): Trip {
  return {
    id: 'example', title: 'Кубок Урала', origin: 'Екатеринбург', destination: 'Первоуральск', km: 96, fuel: 65,
    passengers: ['Лиза К.', 'Глеб М.', 'Антон В.', 'Рита С.', 'Алина Т.', 'Марк Б.', 'Ника Ю.', 'Лев А.'],
    cars: [
      {id:'volvo', driver:'Саша', model:'Volvo XC60', seats:4, trunk:3, consumption:9, active:true},
      {id:'kia', driver:'Илья', model:'Kia Rio', seats:4, trunk:2, consumption:7, active:true},
    ],
    bags:[{id:'kit', name:'Форма команды', size:2}, {id:'balls', name:'Сетка мячей', size:1}, {id:'med', name:'Аптечка', size:1}],
  }
}
export function plan(trip: Trip) {
  const cars = trip.cars.filter(car => car.active).map(car => ({
    car, people: [] as string[], bags: [] as Bag[], freeTrunk: car.trunk,
    costKop: Math.round(trip.km * car.consumption * trip.fuel),
  }))
  let next = 0
  for (const row of cars) {
    row.people = trip.passengers.slice(next, next + row.car.seats)
    next += row.people.length
  }
  const leftPeople = trip.passengers.slice(next)
  const leftBags: Bag[] = []
  // Load indivisible double bags first. Best fit preserves larger free compartments.
  for (const bag of [...trip.bags].sort((a,b) => b.size - a.size)) {
    let best: typeof cars[number] | undefined
    for (const row of cars) {
      if (row.freeTrunk >= bag.size && (!best || row.freeTrunk < best.freeTrunk)) best = row
    }
    if (!best) { leftBags.push(bag); continue }
    best.bags.push(bag)
    best.freeTrunk -= bag.size
  }
  const totalKop = cars.reduce((sum, row) => sum + row.costKop, 0)
  const riders = cars.length + next
  return {cars, leftPeople, leftBags, totalKop, riders,
    perPersonKop: riders ? Math.round(totalKop / riders) : 0,
    ready: cars.length > 0 && leftPeople.length === 0 && leftBags.length === 0}
}
export function money(kop: number) {
  const whole = Math.floor(kop / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
  return whole + (kop % 100 ? ',' + String(kop % 100).padStart(2, '0') : '') + ' ₽'
}
export function message(trip: Trip) {
  const p = plan(trip)
  const lines = [trip.title, trip.origin + ' → ' + trip.destination, trip.km + ' км за весь выезд', '']
  for (const row of p.cars) {
    lines.push(row.car.model + ' · за рулём ' + row.car.driver)
    if (row.people.length) lines.push('Пассажиры: ' + row.people.join(', '))
    if (row.bags.length) lines.push('Багаж: ' + row.bags.map(b => b.name).join(', '))
    lines.push('')
  }
  if (!p.cars.length) lines.push('Нет машин на выезде')
  if (p.leftPeople.length) lines.push('Без места: ' + p.leftPeople.join(', '))
  if (p.leftBags.length) lines.push('Не помещается: ' + p.leftBags.map(b => b.name).join(', '))
  lines.push('Топливо: ' + money(p.totalKop))
  if (p.riders) lines.push('Примерно ' + money(p.perPersonKop) + ' с человека, включая водителей')
  return lines.join('\n')
}
