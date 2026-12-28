import assert from 'node:assert/strict'
import {portfolio,register,review,sellers} from './ledger.js'
const pay=(log,items)=>register(log,sellers[0],items,'Efectivo','')
const a=pay([],{4101:1200,4102:450})
assert.equal(portfolio(a)[0].balance,245000)
assert.equal(portfolio(a)[0].available,243800)
assert.throws(()=>pay(a,{4101:243801}))
assert.throws(()=>pay(a,{4101:1,4104:1}))
assert.throws(()=>pay(a,{4105:1}))
assert.equal(portfolio(review(a,1,'Rechazado','error'))[0].available,245000)
const b=review(a,1,'Aprobado','ok')
assert.throws(()=>review(b,1,'Aprobado','ok'))
assert.equal(portfolio(b)[1].balance,127600)
assert.equal(portfolio(review(pay(b,{4101:243800}),2,'Aprobado','ok'))[0].balance,0)

