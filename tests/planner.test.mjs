import test from 'node:test'
import assert from 'node:assert/strict'
import { example, plan, message, makeTrip } from '../src/planner.ts'

test('demo seats everyone; trip cost includes drivers and all active cars', () => {
  const trip = example(), p = plan(trip)
  assert.equal(p.ready, true)
  assert.deepEqual(p.cars.flatMap(r => r.people), trip.passengers)
  assert.equal(p.riders, 10)
  assert.equal(p.totalKop, 99840)
  assert.equal(p.perPersonKop, 9984)
  assert.equal(new Set(p.cars.flatMap(r => r.bags.map(b => b.id))).size, 3)
})
test('withdrawn vehicle is excluded from seats, baggage and fuel without mutating the roster', () => {
  const t=example(); t.cars[0].active=false
  const p=plan(t)
  assert.deepEqual(p.leftPeople,t.passengers.slice(4))
  assert.equal(p.leftBags.length,2)
  assert.equal(p.totalKop,43680)
  assert.match(message(t),/Без места: Алина Т./)
  t.cars[0].active=true
  assert.equal(plan(t).ready,true)
})
test('a double bag cannot use one free place in each of two trunks', () => {
  const t=example(); t.cars.forEach(c=>c.trunk=1)
  assert.deepEqual(plan(t).leftBags.map(b=>b.id),['kit'])
})
test('two-seaters and single bags use the closest fitting free space', () => {
  const t=example();t.cars[0].trunk=3;t.cars[1].trunk=2
  t.bags=[{id:'x',name:'x',size:1},{id:'y',name:'y',size:2},{id:'z',name:'z',size:2}]
  assert.equal(plan(t).ready,true)
})
test('empty fleet has no share and does not lose unassigned items', () => {
  const t=makeTrip();t.passengers=['Ева'];t.bags=[{id:'m',name:'Мячи',size:1}]
  const p=plan(t)
  assert.equal(p.ready,false);assert.equal(p.perPersonKop,0)
  assert.deepEqual(p.leftPeople,['Ева']);assert.deepEqual(p.leftBags,t.bags)
})
