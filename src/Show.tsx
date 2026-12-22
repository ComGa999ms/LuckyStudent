import {useState} from 'react'
import {random, type Student} from './core'
import {Modal} from './Editor'

export const speeds = ['Nhanh','Tiêu chuẩn','Gameshow']
export const seconds = [
  [5,5,10,5,7,10,5,7,5],
  [10,12,30,12,15,30,12,12,15],
  [15,25,60,25,30,60,20,20,30]
]
export const cards = [
  'Mời một bạn cùng trả lời','Thêm 30 giây suy nghĩ','Xin một gợi ý',
  'Mở sách trong 10 giây','Đổi câu hỏi một lần','Hỏi ý kiến cả lớp',
  'Chọn một trong hai câu hỏi','Miễn trả bài'
]
const defaults = {speed:1, sound:1, pass:false, cards:cards.slice(0,-1), special:true,arcade:true}
export type Options = typeof defaults
export function loadOptions():Options {
  try {
    const o=JSON.parse(localStorage.getItem('lucky-show')||'null')
    if(seconds[o.speed] && [0,1,2].includes(o.sound) && Array.isArray(o.cards))
      return {...defaults,...o,arcade:true,pass:o.arcade===true&&o.pass===true,cards:cards.filter(c=>o.cards.includes(c))}
  } catch {}
  return defaults
}
export function ShowOptions({options,change,close,game}:{
  options:Options;change:(o:Options)=>void;close:()=>void;game:number
}){
  const set=(patch:Partial<Options>)=>change({...options,...patch})
  return <Modal title="Tùy chỉnh trò chơi" close={close}>
    <div className="showOptions">
      <b>Thời lượng</b>
      <div>{speeds.map((s,i)=><button key={s} aria-pressed={i===options.speed}
        onClick={()=>set({speed:i})}>{s} · {seconds[i][game]}s</button>)}</div>
      <b>Hiệu ứng âm thanh</b>
      <div>{['Nhẹ nhàng','Sôi động','Meme hết cỡ'].map((s,i)=><button key={s}
        aria-pressed={i===options.sound} onClick={()=>set({sound:i})}>{s}</button>)}</div>
      {game===3&&<label><input type="checkbox" checked={options.pass} onChange={()=>set({pass:!options.pass})}/> Chuyền bom thay cho gắp thú</label>}
      {game===8&&<label><input type="checkbox" checked={options.special} onChange={()=>set({special:!options.special})}/> Ô đặc biệt trên bàn cờ</label>}
      <b>Thẻ trợ giúp sau khi gọi tên</b>
      {cards.map(c=><label key={c}><input type="checkbox" checked={options.cards.includes(c)}
        onChange={()=>set({cards:options.cards.includes(c)?options.cards.filter(v=>v!==c):[...options.cards,c]})}/> {c}</label>)}
      <button className="primary" onClick={close}>Xong</button>
    </div>
  </Modal>
}
export function Bonus({deck}:{deck:string[]}){
  const [card,set]=useState('')
  if(!deck.length)return null
  return card?<b className="bonus" role="status">✦ {card}</b>:
    <button onClick={()=>set(deck[random(deck.length)])}>Rút thẻ trợ giúp</button>
}

export function Pass({items,t,index,seed}:{items:Student[];t:number;index:number;seed:number}){
  const n=items.length
  const stop=.76+seed%14/100
  const progress=Math.min(1,t/stop)
  const steps=Math.min(48,12+n)+seed%8
  const move=steps*(.45*progress+.55*progress**2)
  const current=(Math.max(0,index)-steps+Math.floor(move)+n*100)%n
  const student=items[current]
  return <div className="passScene">
    <b>{!t?'Khi nhạc dừng, bóng ở tay ai?':progress===1?'Hết giờ!':progress>.7?'Nhanh lên nào!':'Chuyền tiếp!'}</b>
    <div className="passOrb" style={{transform:'translateY('+(-6*Math.sin(Math.PI*(move%1)))+'cqh)'}}>
      {progress===1?'💥':'💣'}
    </div>
    <div className="passLine">{[-2,-1,0,1,2].map(i=><b key={i}>{items[(current+i+n*2)%n].serial}</b>)}</div>
    <strong>{student.nickname||student.name}</strong>
  </div>
}
