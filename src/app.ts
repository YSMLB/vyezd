import { example, key, makeTrip, message, money, plan, type Bag, type Car, type Trip } from './planner.ts'
import { button, c, group, icon, ios, menuRow, routeArt, tabs, txt, type Part, type Tab } from './interface.ts'

interface Book { current: string; trips: Trip[] }
interface Field {
  id: string
  title: string
  value: string
  placeholder?: string
  numeric?: boolean
}
const storageKey = 'vyezd.trips.v1'
function number(s:string, min:number, max:number, whole=false) {
  const cleaned=s.trim().replace(',', '.')
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return NaN
  const n=Number(cleaned)
  return n>=min && n<=max && (!whole || Number.isInteger(n)) ? n : NaN
}
function norm(s:string) { return s.trim().toLowerCase() }

export function start() {
  theme({colorScheme:'light'})
  const seed=example()
  let book:Book={current:seed.id,trips:[seed]}
  let storageError=''
  try {
    const raw=localStorage.getItem(storageKey)
    if(raw) {
      const parsed=JSON.parse(raw) as Book
      if (!Array.isArray(parsed.trips) || !parsed.trips.some(t=>t.id===parsed.current) ||
        !parsed.trips.every(t=>typeof t.title==='string' && Array.isArray(t.passengers) && Array.isArray(t.cars) && Array.isArray(t.bags))) throw Error()
      book=parsed
    }
  } catch {storageError='Не удалось прочитать поездки с устройства.'}
  function trip() { return book.trips.find(t=>t.id===book.current)! }
  function save() {
    try {localStorage.setItem(storageKey,JSON.stringify(book));storageError=''}
    catch {storageError='Изменения доступны до закрытия приложения. Не удалось записать их на устройство.'}
  }
  function openTab(tab:Tab) {
    if(tab==='home') home()
    else if(tab==='team') team()
    else cars()
  }
  function page(id:string,title:string,parts:Part[],tab?:Tab,back?:()=>void,action?:Part) {
    const heading=UIRow(...(back?[UIButton(icon('back',c.accent)).style({width:44,height:44,alignItems:'center',justifyContent:'center',backgroundColor:c.tint,borderRadius:22}).named('back').onClick(back)]:[]),
      txt(title,ios?32:28,ios?750:600).style({flex:1}),...(action?[action]:[])).style({alignItems:'center',gap:9,paddingHorizontal:16,paddingVertical:9})
    const body=UIScrollable(UIColumn(...parts).style({gap:12,paddingHorizontal:16,paddingBottom:20,paddingTop:4})).style({flex:1})
    const screen=UIScreen(heading,...(storageError?[txt(storageError,14,600,c.warning).style({paddingHorizontal:16})]:[]),body,...(tab?[tabs(tab,openTab)]:[]))
      .style({paddingTop:'comfort-top',paddingBottom:'comfort-bottom',backgroundColor:c.bg}).named(id)
    if(back)screen.onBack(back)
    else if(tab!=='home')screen.onBack(home)
    screen.open()
  }
  function form(id:string,title:string,fields:Field[],back:()=>void,submit:(v:Record<string,string>)=>string|void,extras:Part[]=[]) {
    const controls=fields.map(f=>{
      const input=UIInput({height:46,paddingHorizontal:12,borderWidth:1,borderColor:c.rule,borderRadius:10,
        backgroundColor:c.bg,fontSize:17,color:c.ink,placeholderColor:c.soft,placeholder:f.placeholder??'',maxLength:f.id==='names'?700:80,
        type:f.numeric?'decimal':'text'}).named(f.id)
      input.value=f.value
      return {id:f.id,input,view:UIColumn(txt(f.title,14,600),input).style({gap:5})}
    })
    const error=txt('',14,600,c.warning).named('form-error')
    page(id,title,[group(...controls.map(e=>e.view)),error,button('Сохранить','save',()=>{
      const v:Record<string,string>={}
      for(const item of controls)v[item.id]=item.input.value.trim()
      const problem=submit(v)
      if(problem)error.text=problem
    },true,'check'),...extras],undefined,back)
  }
  function home() {
    const t=trip(),p=plan(t)
    const hero=UIColumn(txt(t.id==='example'?'Демонстрационный выезд':'Маршрут команды',13,650,c.lime),
      txt(t.title,ios?35:32,750,'#FFFFFF'),routeArt(),
      UIRow(txt(t.origin,15,650,'#FFFFFF').style({flex:1}),txt(t.destination,15,650,'#FFFFFF').style({flex:1,textAlign:'right'})),
      txt(t.km+' км за весь выезд',14,400,'#D1E8D9')).style({padding:18,gap:5,backgroundColor:c.forest,borderRadius:ios?19:29})
    function stat(value:number,label:string) {
      return UIColumn(txt(String(value),26,700),txt(label,13,500,c.soft)).style({flex:1,gap:2})
    }
    const summary=UIRow(stat(p.cars.length+t.passengers.length,'В составе'),stat(p.cars.length,'Машины'),stat(t.bags.length,'Вещи'))
      .style({padding:16,backgroundColor:c.card,borderRadius:ios?15:22})
    page('home','Выезд',[hero,summary,button('Открыть рассадку','result',result,true,'route'),
      group(menuRow('Параметры маршрута',t.km+' км · '+t.fuel+' ₽/л','edit','edit-trip',()=>tripForm(false)),
        menuRow('Снаряжение',t.bags.length+' поз. к погрузке','bag','gear',gear))],'home',undefined,
      button('Выезды','all-trips',library,false,'chevrons'))
  }
  function library() {
    page('library','Мои выезды',[button('Новый выезд','new-trip',()=>tripForm(true),true,'plus'),
      group(...book.trips.map(t=>menuRow(t.title,t.origin+' → '+t.destination,'route','open-'+t.id,()=>{book.current=t.id;save();home()})))],undefined,home)
  }
  function tripForm(fresh:boolean) {
    const t=fresh?makeTrip():trip()
    const back=fresh?library:home
    form('trip-form',fresh?'Новый выезд':'Маршрут',[
      {id:'title',title:'Название выезда',value:t.title,placeholder:'Например, гостевой матч'},
      {id:'origin',title:'Откуда',value:t.origin},{id:'destination',title:'Куда',value:t.destination},
      {id:'km',title:'Весь путь, включая обратный, км',value:t.km?String(t.km):'',numeric:true},
      {id:'fuel',title:'Цена топлива, ₽ за литр',value:t.fuel?String(t.fuel):'',numeric:true},
    ],back,v=>{
      if(!v.title||!v.origin||!v.destination)return 'Укажите название и оба пункта маршрута.'
      const km=number(v.km,0.01,100000),fuel=number(v.fuel,0.01,10000)
      if(!Number.isFinite(km)||!Number.isFinite(fuel))return 'Проверьте расстояние и цену топлива. Оба значения должны быть больше нуля.'
      Object.assign(t,{title:v.title,origin:v.origin,destination:v.destination,km,fuel})
      if(fresh){book.trips.unshift(t);book.current=t.id}
      save();home()
    })
  }
  function team() {
    const t=trip()
    const drivers=t.cars.filter(x=>x.active)
    const parts:Part[]=[button('Добавить пассажиров','add-person',()=>person(),true,'plus')]
    if(t.passengers.length)parts.push(group(txt('Пассажиры · '+t.passengers.length,18,700),
      ...t.passengers.map((name,i)=>menuRow(name,'Пассажир','users','person-'+i,()=>person(i)))))
    else parts.push(group(txt('Кто едет пассажиром?',19,700),txt('Можно добавить сразу несколько имён через запятую.',15,400,c.soft)))
    if(drivers.length)parts.push(group(txt('За рулём · '+drivers.length,18,700),...drivers.map(d=>menuRow(d.driver,d.model,'car','driver-'+d.id,()=>carForm(d,team)))))
    page('team','Команда',parts,'team')
  }
  function person(index?:number) {
    const t=trip(),editing=index!==undefined
    form('person-form',editing?'Пассажир':'Пассажиры',[
      {id:'names',title:editing?'Имя пассажира':'Имена через запятую',value:editing?t.passengers[index]:'',placeholder:'Аня К., Лев П.'},
    ],team,v=>{
      const names=v.names.split(',').map(s=>s.trim()).filter(Boolean)
      if(!names.length || (editing&&names.length!==1))return 'Укажите '+(editing?'одно имя.':'хотя бы одно имя.')
      if(names.some(n=>n.length>80))return 'Сократите имя до 80 знаков.'
      const seen=new Set([...t.passengers.filter((_,i)=>i!==index),...t.cars.map(x=>x.driver)].map(norm))
      for(const n of names){if(seen.has(norm(n)))return 'Имя «'+n+'» уже есть. Для тёзок добавьте фамилию.';seen.add(norm(n))}
      if(editing)t.passengers[index]=names[0];else t.passengers.push(...names)
      save();team()
    },editing?[button('Убрать из состава','remove-person',()=>{t.passengers.splice(index,1);save();team()})]:[])
  }
  function cars() {
    const t=trip()
    const parts:Part[]=[button('Добавить машину','add-car',()=>carForm(),true,'plus')]
    if(!t.cars.length)parts.push(group(txt('Пока нет машин',19,700),txt('Укажите водителя, свободные места и размер багажника.',15,400,c.soft)))
    for(const car of t.cars)parts.push(group(menuRow(car.model,car.driver+' · '+(car.active?'едет':'пропускает выезд'),'car','edit-'+car.id,()=>carForm(car)),
      txt('Мест для пассажиров: '+car.seats+'   ·   Багажных мест: '+car.trunk,14,400,c.soft),
      button(car.active?'Снять с выезда':'Вернуть в выезд','toggle-'+car.id,()=>{car.active=!car.active;save();cars()})))
    page('cars','Машины',parts,'cars')
  }
  function carForm(car?:Car,back:()=>void=cars) {
    const t=trip()
    form('car-form',car?'Машина':'Новая машина',[
      {id:'model',title:'Машина',value:car?.model??'',placeholder:'Например, Kia Rio'},
      {id:'driver',title:'Водитель',value:car?.driver??''},
      {id:'seats',title:'Места без водителя',value:String(car?.seats??4),numeric:true},
      {id:'trunk',title:'Сколько обычных сумок входит',value:String(car?.trunk??2),numeric:true},
      {id:'rate',title:'Расход, л на 100 км',value:String(car?.consumption??8),numeric:true},
    ],back,v=>{
      if(!v.driver||!v.model)return 'Укажите машину и водителя.'
      if(t.passengers.some(x=>norm(x)===norm(v.driver))||t.cars.some(x=>x.id!==car?.id&&norm(x.driver)===norm(v.driver)))return 'Этот человек уже есть в составе. Проверьте имя водителя.'
      const seats=number(v.seats,0,100,true),trunk=number(v.trunk,0,100,true),consumption=number(v.rate,0.01,150)
      if(![seats,trunk,consumption].every(Number.isFinite))return 'Места и сумки — целые числа от 0 до 100. Расход — больше 0 и до 150 л.'
      const data={model:v.model,driver:v.driver,seats,trunk,consumption}
      if(car)Object.assign(car,data);else t.cars.push({...data,id:key(),active:true})
      save();back()
    },car?[button('Удалить машину','remove-car',()=>{t.cars=t.cars.filter(x=>x.id!==car.id);save();back()})]:[])
  }
  function gear() {
    const t=trip(),parts:Part[]=[button('Добавить снаряжение','add-bag',()=>bagForm(),true,'plus')]
    if(t.bags.length)parts.push(group(...t.bags.map(b=>menuRow(b.name,b.size===1?'Одна обычная сумка':'Занимает два места в одном багажнике','bag','bag-'+b.id,()=>bagForm(b)))))
    else parts.push(group(txt('Багаж пока пуст',19,700),txt('Добавьте форму, инвентарь или общую аптечку.',15,400,c.soft)))
    page('gear','Снаряжение',parts,undefined,home)
  }
  function bagForm(bag?:Bag) {
    const t=trip()
    form('bag-form','Предмет багажа',[
      {id:'bag-name',title:'Название',value:bag?.name??''},{id:'size',title:'Багажных мест · 1 или 2',value:String(bag?.size??1),numeric:true}
    ],gear,v=>{
      const size=number(v.size,1,2,true)
      if(!v['bag-name']||(size!==1&&size!==2))return 'Укажите название и размер — 1 или 2 места.'
      const data={name:v['bag-name'],size:size as 1|2}
      if(bag)Object.assign(bag,data);else t.bags.push({...data,id:key()})
      save();gear()
    },bag?[button('Убрать предмет','remove-bag',()=>{t.bags=t.bags.filter(x=>x.id!==bag.id);save();gear()})]:[])
  }
  function result() {
    const t=trip(),p=plan(t)
    const status=p.ready?'Все по местам':'Нужно проверить'
    const warnings:string[]=[]
    if(!p.cars.length)warnings.push('Нет машин на выезде.')
    if(p.leftPeople.length)warnings.push('Без места: '+p.leftPeople.join(', '))
    if(p.leftBags.length)warnings.push('Не помещается: '+p.leftBags.map(b=>b.name).join(', '))
    const summary=UIColumn(UIRow(icon(p.ready?'check':'alert',p.ready?c.lime:c.warning),txt(status,22,700,p.ready?'#FFFFFF':c.warning)).style({gap:10,alignItems:'center'}),
      ...warnings.map(w=>txt(w,15,500,c.warning)),...(p.ready?[txt('В машинах: '+p.riders+' чел. · Багаж: '+t.bags.length+' поз.',15,500,'#D1E8D9')]:[]))
      .style({padding:18,gap:8,backgroundColor:p.ready?c.forest:c.warnBg,borderRadius:ios?16:24})
    const parts:Part[]=[summary]
    if(!p.ready)parts.push(button('Изменить машины','fix-cars',cars,false,'car'))
    for(const r of p.cars)parts.push(group(txt(r.car.model,20,700),txt('За рулём · '+r.car.driver,15,650,c.accent),
      txt(r.people.length?r.people.join(', '):'Без пассажиров'),txt('Багаж · '+(r.bags.map(b=>b.name).join(', ')||'пусто'),14,400,c.soft),
      txt('Топливо · '+money(r.costKop),14,600)))
    parts.push(group(txt('Расходы на топливо',17,650),txt(money(p.totalKop),30,750),
      txt(p.riders?'≈ '+money(p.perPersonKop)+' с человека, включая водителей':'Добавьте машину для расчёта.',15,500,c.soft)),
      button('Текст для команды','export',exportText,true,'copy'))
    page('result','Рассадка',parts,undefined,home)
  }
  function exportText() {
    const text=message(trip()),note=txt('',14,600,c.accent)
    page('export','Для команды',[group(txt(text,16)),button('Скопировать','copy',()=>{
      try{clipboard.write(text);note.text='Текст скопирован'}catch{note.text='Не удалось скопировать текст'}
    },true,'copy'),note],undefined,result)
  }
  home()
}
