import React,{useState,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {portfolio,register,review,sellers} from './ledger'
import './style.css'

const key='ludafa.demo.v1'
const read=()=>JSON.parse(localStorage.getItem(key)||'[]')
const money=n=>new Intl.NumberFormat('es-EC',{style:'currency',currency:'USD'}).format(n/100)
const date=n=>new Date(n).toLocaleString('es-EC')
const sum=(rows,k)=>rows.reduce((s,r)=>s+r[k],0)
const tabs=['Vendedores','Cobranzas','Gerencia']

function App(){
  const [log,setLog]=useState(read)
  const [tab,setTab]=useState(0)
  const [seller,setSeller]=useState(sellers[0])
  const [query,search]=useState('')
  const [action,setAction]=useState(null)
  const [message,notify]=useState('')
  const dialog=useRef()
  const rows=portfolio(log).filter(r=>tab || r.seller===seller)
  const payments=log.filter(p=>tab || p.seller===seller)
  const approved=payments.filter(p=>p.state==='Aprobado')
  const visible=rows.filter(r=>(r.client+' '+r.id+' '+r.seller).toLowerCase().includes(query.toLowerCase()))
  const selected=rows.filter(r=>r.client===action?.client && r.available)
  const metrics={'Cartera pendiente':sum(rows,'balance'),'Cartera vencida':sum(rows.filter(r=>r.days<0),'balance'),
    'En revisión':sum(rows,'pending'),'Cobros aprobados':sum(approved,'total')}
  function open(data){
    setAction(data)
    dialog.current.showModal()
  }
  function save(e){
    e.preventDefault()
    const data=new FormData(e.target)
    try{
      if(JSON.stringify(read())!==JSON.stringify(log)) throw Error('Hay cambios en otra pestaña. Recarga la página.')
      const items={}
      for(const r of selected){
        const amount=data.get(String(r.id))
        if(amount) items[r.id]=Math.round(Number(amount)*100)
      }
      const next=action.state?review(log,action.id,action.state,data.get('reason')):
        register(log,seller,items,data.get('method'),data.get('reference').trim())
      localStorage.setItem(key,JSON.stringify(next))
      setLog(next)
      notify(action.state?'Cobro '+action.state.toLowerCase()+'.':'Cobro registrado. Entra en Cobranzas para revisarlo.')
      dialog.current.close()
    }catch(error){alert(error.message)}
  }
  return <>
    <header><div><b className="text-xl tracking-widest">LUDAFA <span className="text-teal-300">/ ERP</span></b>
    <nav>{tabs.map((t,i)=><button key={t} className={tab===i?'active':''} onClick={()=>{setTab(i);search('');notify('')}}>{t}</button>)}</nav>
    <span className="text-sm text-teal-200">● Demo local · USD</span></div></header>
    <main className="space-y-5">
    <div className="line"><div><h1>{['Mi cartera','Revisión de cobros','Resumen ejecutivo'][tab]}</h1>
    <small>Datos ficticios · Perfiles simulados · Usa solo referencias de prueba</small></div>
    {!tab && <select aria-label="Vendedor" value={seller} onChange={e=>{setSeller(e.target.value);search('');notify('')}}>{sellers.map(s=><option key={s}>{s}</option>)}</select>}</div>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{Object.entries(metrics).map(([name,v])=><article key={name}>{name}<strong>{money(v)}</strong></article>)}</div>
    {message && <p role="status" className="text-teal-800">{message}</p>}
    {tab===2 && <section><h2>Recuperación por vendedor</h2>{sellers.map(s=>{
      const total=sum(rows.filter(r=>r.seller===s),'total')
      const paid=sum(approved.filter(p=>p.seller===s),'total')
      return <div key={s} className="mt-4"><div className="line">{s}<b>{money(paid)} de {money(total)}</b></div>
      <progress className="w-full accent-teal-700" max={total} value={paid}/></div>
    })}</section>}
    {tab!==1 && <section><div className="line mb-4"><h2>Facturas · {visible.length}</h2><input type="search" placeholder="Buscar cliente o factura" value={query} onChange={e=>search(e.target.value)}/></div>
    <div className="overflow-x-auto"><table><thead><tr>{['Cliente','Factura','Vencimiento','Original','Saldo','En revisión',tab?'Vendedor':'Acción'].map(t=><th key={t}>{t}</th>)}</tr></thead>
    <tbody>{visible.map(r=><tr key={r.id}><td><b>{r.client}</b></td><td>F-{r.id}</td>
    <td><em className={r.days<0 && r.balance?'warn':''}>{!r.balance?'Pagada':r.days<0?'Hace '+(-r.days)+' días':'En '+r.days+' días'}</em></td>
    <td>{money(r.total)}</td><td><b>{money(r.balance)}</b></td><td>{money(r.pending)}</td>
    <td>{tab?r.seller:r.available?<button className="primary" onClick={()=>open(r)}>Cobrar</button>:'—'}</td></tr>)}</tbody></table></div>
    <small className="mt-4">El saldo disminuye al aprobar el cobro. Los importes en revisión quedan reservados.</small></section>}
    <section><h2>Historial de cobros</h2>
    {!payments.length && <p className="py-6">Todavía no hay cobros. Selecciona «Cobrar» en Vendedores para comenzar.</p>}
    {payments.map(p=><div key={p.id} className="line py-4 border-b border-slate-100">
    <div className="break-all"><b>#{p.id} · {p.client} · {money(p.total)}</b>
    <small>{p.seller} · {date(p.created)} · {p.method} {p.reference}</small>
    <small>{Object.entries(p.items).map(([id,v])=>'F-'+id+' · '+money(v)).join(' / ')}</small>
    {p.reviewed && <small>Cobranzas · {date(p.reviewed)} · {p.reason}</small>}</div>
    <em className={p.state==='Aprobado'?'':'warn'}>{p.state}</em>
    {tab===1 && p.state==='Pendiente' && <div className="flex gap-2"><button onClick={()=>open({...p,state:'Rechazado'})}>Rechazar</button>
    <button className="primary" onClick={()=>open({...p,state:'Aprobado'})}>Aprobar</button></div>}</div>)}</section>
    <small>Escenario fijo de prueba. Las operaciones se guardan solo en este navegador.</small>
    </main>
    <dialog ref={dialog} onClose={()=>setAction(null)}>{action && <form onSubmit={save}>
    <h2>{action.state?(action.state==='Aprobado'?'Aprobar':'Rechazar')+' cobro #'+action.id:'Registrar cobro'} · {action.client}</h2>
    {action.state?<label>Motivo de la decisión · {money(action.total)}<input name="reason" required maxLength="120"/></label>:<>
    <small>Indica cuánto aplicar a cada factura. Deja en blanco las demás.</small>
    {selected.map(r=><label key={r.id}>F-{r.id} · Disponible {money(r.available)}
    <input name={r.id} type="number" min="0.01" step="0.01" max={r.available/100} required={r.id===action.id} placeholder={r.id===action.id?'Importe requerido':'Opcional'}/></label>)}
    <label>Forma de pago<select name="method">{['Efectivo','Transferencia','Cheque','Depósito','Otros'].map(m=><option key={m}>{m}</option>)}</select></label>
    <label>Referencia ficticia<input name="reference" maxLength="60"/></label></>}
    <div className="line"><button type="button" onClick={()=>dialog.current.close()}>Cancelar</button><button className="primary">Confirmar</button></div>
    </form>}</dialog>
  </>
}
createRoot(document.getElementById('root')).render(<App/>)
