// Origen: OpenCode · openai/gpt-6.3-astra · razonamiento: no registrado · 2026-12-25 · sesión ses_d59fc60a8ffdYuwxDUkidBUCbs
'use client';

import { useState } from 'react';
import { useAdminI18n } from '@/app/admin/adminI18n';
import type { FinanceEntry } from '@/lib/financeTypes';
import { formatCop, formatDateShort } from '../lib/financeUi';

type Tags = {category?:string; vendor?:string};
type Dimension = keyof Tags | 'payer';

export default function ExpenseBreakdown({entries,members}:{
  entries:FinanceEntry[]; members:Map<string,string>;
}) {
  const {t}=useAdminI18n();
  const [tags,setTags]=useState<Record<string,Tags>>({});
  const [dimension,setDimension]=useState<Dimension>('payer');
  const labels={payer:t('Pagador','Payer'),category:t('Categoría','Category'),vendor:t('Proveedor','Vendor')};
  const expenses=entries.filter(e=>e.kind==='gasto' && !e.archived_at);
  const groups=new Map<string,{rows:FinanceEntry[];total:number;missing:number}>();
  for(const e of expenses){
    const key=dimension==='payer'?e.paid_by??'':tags[e.id]?.[dimension]?.trim().toLowerCase()??'';
    const group=groups.get(key)??{rows:[],total:0,missing:0};
    group.rows.push(e);
    if(e.amount_cop==null) group.missing++;
    else group.total+=Math.round(Number(e.amount_cop)*100);
    groups.set(key,group);
  }
  if(!expenses.length) return null;
  const field='mt-1 min-h-11 w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3 text-base';
  return <details className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-4 text-sm text-[var(--txt)]">
    <summary className="min-h-11 cursor-pointer py-3 font-syne font-bold transition-colors hover:text-[var(--acc)]">
      {t('Desglose de gastos visibles','Visible expense breakdown')} ({expenses.length})
    </summary>
    <p className="text-[var(--soft)]">{t('Solo gastos, sin pagos al equipo ni reembolsos. Categoría y proveedor son etiquetas temporales. Se borran al salir de Movimientos o recargar.','Expenses only, excluding team payments and reimbursements. Category and vendor labels are cleared when leaving Entries or refreshing.')}</p>
    <div className="my-3 flex flex-wrap gap-2">
      {(Object.keys(labels) as Dimension[]).map(key=><button key={key} type="button" aria-pressed={dimension===key}
        className="min-h-11 rounded-lg border border-[var(--line)] px-3 transition-colors hover:border-[var(--acc)] aria-pressed:border-[var(--acc)] aria-pressed:font-bold"
        onClick={()=>setDimension(key)}>{labels[key]}</button>)}
    </div>
    {[...groups].sort((a,b)=>b[1].total-a[1].total).map(([key,group])=>{
      const name=dimension==='payer'?(key?members.get(key)??t('Miembro no disponible','Member unavailable'):t('Sin pagador registrado','No payer recorded')):
        tags[group.rows[0].id]?.[dimension]?.trim()||t('Sin clasificar','Unclassified');
      return <details key={`${dimension}:${key}`} className="border-t border-[var(--line)]">
        <summary className="min-h-11 cursor-pointer py-3 [overflow-wrap:anywhere]">
          {name} ({group.rows.length}) · <strong>{formatCop(group.total/100)}</strong>
          {group.missing>0 && ` · ${group.missing} ${t('sin conversión, excluidos','unconverted, excluded')}`}
        </summary>
        {group.rows.map(e=><p key={e.id} className="flex flex-wrap justify-between gap-2 py-2">
          <span>{formatDateShort(e.entry_date)} · {e.concept}</span>
          <span>{e.amount_cop==null?`${e.amount} ${e.currency}`:formatCop(Number(e.amount_cop))}</span>
        </p>)}
      </details>;
    })}
    <details className="border-t border-[var(--line)]">
      <summary className="min-h-11 cursor-pointer py-3 font-bold">{t('Asignar etiquetas temporales','Assign temporary labels')}</summary>
      {expenses.map(e=><fieldset key={e.id} className="mb-4 grid min-w-0 gap-2 sm:grid-cols-2">
        <legend className="mb-2">{formatDateShort(e.entry_date)} · {e.concept} · {e.amount} {e.currency}</legend>
        {(['category','vendor'] as const).map(key=><label key={key}>{labels[key]}
          <input className={field} maxLength={100} value={tags[e.id]?.[key]??''} onChange={event=>{
            const value=event.target.value;
            setTags(prev=>({...prev,[e.id]:{...prev[e.id],[key]:value}}));
          }}/>
        </label>)}
      </fieldset>)}
    </details>
  </details>;
}
