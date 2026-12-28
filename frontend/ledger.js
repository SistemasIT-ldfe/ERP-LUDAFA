export const sellers=['Ana Vega','Luis Ríos']
export const clients=['Comercial Aurora','Mercado del Valle','Almacenes Brisa','Distribuidora Costa']
export const invoices=[
  [0,245000,-38],[0,128050,-9],[0,94000,12],[1,312000,19],
  [2,198000,-21],[2,84500,8],[3,265000,-4],[3,110000,25]
].map(([client,total,days],i)=>({id:4101+i,client:clients[client],seller:sellers[Math.floor(client/2)],total,days}))

export function portfolio(log){
  return invoices.map(row=>{
    let balance=row.total, pending=0
    for(const p of log){
      const amount=p.items[row.id]||0
      if(p.state==='Aprobado') balance-=amount
      if(p.state==='Pendiente') pending+=amount
    }
    return {...row,balance,pending,available:balance-pending}
  })
}

export function register(log, seller, items, method, reference){
  const rows=portfolio(log)
  const lines=Object.entries(items)
  const client=rows.find(r=>r.id===Number(lines[0]?.[0]))?.client
  if(!client || lines.some(([id,value])=>{
    const r=rows.find(x=>String(x.id)===id)
    return !r || r.client!==client || r.seller!==seller ||
      !Number.isSafeInteger(value) || value<=0 || value>r.available
  })) throw Error('Revisa los importes disponibles y el cliente.')
  return [{id:log.length+1,client,seller,items,method,reference,
    total:lines.reduce((sum,[,v])=>sum+v,0),state:'Pendiente',created:Date.now()},...log]
}

export function review(log,id,state,reason){
  if(!['Aprobado','Rechazado'].includes(state) || !reason.trim() ||
    !log.some(p=>p.id===id && p.state==='Pendiente')) throw Error('Revisa el estado y el motivo.')
  return log.map(p=>p.id===id?{...p,state,reason,reviewed:Date.now()}:p)
}
