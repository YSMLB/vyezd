export type Part = ReturnType<typeof UIColumn> | ReturnType<typeof UIRow> | ReturnType<typeof UIButton> | ReturnType<typeof UIText> | ReturnType<typeof UIImage> | ReturnType<typeof UIInput>
export type Tab = 'home' | 'team' | 'cars'
const paths = {
  route:'<circle cx="5" cy="17" r="2"/><circle cx="19" cy="6" r="2"/><path d="M7 17h6a4 4 0 0 0 0-8h-2a2 2 0 0 1 0-4h5"/>',
  users:'<circle cx="9" cy="8" r="3"/><path d="M3 19v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5"/>',
  car:'<path d="m3 12 2-6h14l2 6v6H3zM3 12h18M6 18v2m12-2v2M6 15h2m8 0h2"/>',
  bag:'<rect x="3" y="8" width="18" height="12" rx="3"/><path d="M8 8V6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m-9 4v4m10-4v4"/>',
  fuel:'<path d="M3 20h11M5 20V4h8v16M5 10h8m0 2h2a2 2 0 0 1 2 2v2a2 2 0 0 0 4 0V9l-4-4"/>',
  next:'<path d="m9 5 7 7-7 7"/>', back:'<path d="m15 5-7 7 7 7"/>', plus:'<path d="M12 5v14M5 12h14"/>',
  check:'<path d="m4 12 5 5L20 6"/>', alert:'<path d="m12 3 10 17H2zM12 9v4m0 3v.3"/>',
  copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V3H4v13h2"/>',
  edit:'<path d="m4 16 11-11 4 4L8 20H4zm9-9 4 4"/>', chevrons:'<path d="m5 8 4-4 4 4m-2 8 4 4 4-4"/>',
}
export type Icon = keyof typeof paths
export function icon(name:Icon,color:string,size=22) {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="'+color+'" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>'
  return UIImage(SvgSource(svg)).style({width:size,height:size,flexShrink:0})
}
export const ios = device.platform === 'ios'
export const c = {
  bg:ios?'#F7F7F2':'#F2F5ED', card:'#FFFFFF', ink:'#122B25', soft:'#4F655D', rule:'#DFE5DC',
  accent:ios?'#006852':'#175D49', tint:ios?'#E5F2EB':'#DCEAD9', forest:'#103F35',
  lime:'#D9F888', warning:'#843D1C', warnBg:'#FFECDB',
}
export function txt(value:string,size=16,weight=400,color=c.ink) {
  return UIText(value).style({fontFamily:ios?'Arial':'Roboto',fontSize:size,fontWeight:weight,fontStyle:'normal',color})
}
export function group(...parts:Part[]) {
  return UIColumn(...parts).style({gap:10,padding:16,borderRadius:ios?15:22,backgroundColor:c.card})
}
export function button(title:string,id:string,act:()=>void,primary=false,glyph?:Icon) {
  const ink=primary?'#FFFFFF':c.accent
  const row = UIRow(...(glyph?[icon(glyph,ink,19)]:[]),txt(title,15,650,ink)).style({gap:8,alignItems:'center',justifyContent:'center'})
  return UIButton(row).named(id).onClick(act).style({minHeight:46,paddingHorizontal:14,paddingVertical:8,
    backgroundColor:primary?c.accent:c.tint,borderRadius:ios?13:26,justifyContent:'center',alignItems:'center'})
}
export function menuRow(title:string,detail:string,glyph:Icon,id:string,go:()=>void) {
  const mark=UIColumn(icon(glyph,c.accent)).style({width:40,height:40,borderRadius:ios?11:20,backgroundColor:c.tint,alignItems:'center',justifyContent:'center'})
  return UIButton(UIRow(mark,UIColumn(txt(title,16,650),txt(detail,13,400,c.soft)).style({flex:1,gap:3}),icon('next',c.soft,15))
    .style({width:'100%',alignItems:'center',gap:12})).named(id).onClick(go).style({minHeight:54,justifyContent:'center',alignItems:'stretch'})
}
export function tabs(active:Tab,go:(t:Tab)=>void) {
  const entries: [Tab,string,Icon][]=[['home','Выезд','route'],['team','Команда','users'],['cars','Машины','car']]
  const bar=UIRow(...entries.map(([id,name,glyph])=>{
    const on=id===active
    const ink=on?c.accent:c.soft
    const mark=UIColumn(icon(glyph,ink,21)).style({height:26,width:56,alignItems:'center',justifyContent:'center',borderRadius:16,backgroundColor:on&&!ios?c.tint:'transparent'})
    return UIButton(UIColumn(mark,txt(name,12,on?700:500,ink)).style({gap:2,alignItems:'center'})).named('tab-'+id).onClick(()=>go(id))
      .style({flex:1,minHeight:ios?48:60,justifyContent:'center',borderRadius:24,backgroundColor:on&&ios?c.tint:'transparent'})
  })).style({padding:4,backgroundColor:c.card,borderRadius:ios?28:0,borderColor:c.rule,borderWidth:ios?1:0,borderTopWidth:1})
  return UIColumn(bar).style({paddingHorizontal:ios?14:0,paddingVertical:ios?5:0})
}
// A schematic route between two running tracks. It does not imply GPS navigation.
export function routeArt() {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="84" viewBox="0 0 320 84">'+
  '<g fill="none" stroke="#2B594B" stroke-width="1.4"><rect x="-22" y="16" width="123" height="84" rx="42"/><rect x="-16" y="22" width="111" height="72" rx="36"/><rect x="-10" y="28" width="99" height="60" rx="30"/><rect x="224" y="-29" width="122" height="94" rx="47"/><rect x="230" y="-23" width="110" height="82" rx="41"/><rect x="236" y="-17" width="98" height="70" rx="35"/></g>'+
  '<path d="M24 58h70c27 0 24-34 53-34h44c28 0 25 22 53 22h47" fill="none" stroke="#D9F888" stroke-width="4" stroke-linecap="round"/>'+
  '<circle cx="24" cy="58" r="7" fill="#103F35" stroke="#D9F888" stroke-width="3"/><circle cx="291" cy="46" r="5" fill="#D9F888"/><path d="M291 45V12h19l-5 6 5 5h-19" fill="#D9F888" stroke="#D9F888" stroke-width="2"/></svg>'
  return UIImage(SvgSource(svg)).style({height:80,width:'100%',objectFit:'contain'})
}
