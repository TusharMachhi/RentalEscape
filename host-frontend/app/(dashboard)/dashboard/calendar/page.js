"use client";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useHostProperties, usePropertyAction } from "@/hooks/use-properties.js";
import { propertyApi } from "@/services/properties.api.js";
import { Button, EmptyState, ErrorState, PageHeader, Panel } from "@/components/common/ui.js";
import { unwrapList } from "@/utils/format.js";
const iso = (date) => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
export default function CalendarPage(){
 const propertiesQuery=useHostProperties({page:1,limit:100});
 const properties=unwrapList(propertiesQuery.data,"properties");
 const [propertyId,setPropertyId]=useState("");
 const [month,setMonth]=useState(()=>new Date());
 const [selected,setSelected]=useState([]);
 const activeId=propertyId||properties[0]?._id;
 const range=useMemo(()=>({from:iso(new Date(month.getFullYear(),month.getMonth(),1)),to:iso(new Date(month.getFullYear(),month.getMonth()+1,1))}),[month]);
 const availabilityQuery=useQuery({queryKey:["property-availability",activeId,range.from,range.to],queryFn:({signal})=>propertyApi.getAvailability(activeId,range.from,range.to,signal),enabled:Boolean(activeId)});
 const availability=usePropertyAction(({id,blockDates,unblockDates})=>propertyApi.availability({id,blockDates,unblockDates}));
 const days=useMemo(()=>{const y=month.getFullYear(),m=month.getMonth(),first=new Date(y,m,1),offset=(first.getDay()+6)%7,n=new Date(y,m+1,0).getDate();return [...Array(offset).fill(null),...Array.from({length:n},(_,i)=>new Date(y,m,i+1))]},[month]);
 const booked=new Set(availabilityQuery.data?.bookedDates||[]);
 const blocked=new Set(availabilityQuery.data?.blockedDates||[]);
 const toggle=(value)=>setSelected(s=>s.includes(value)?s.filter(d=>d!==value):[...s,value]);
 const save=()=>{const blockDates=selected.filter(d=>!blocked.has(d)),unblockDates=selected.filter(d=>blocked.has(d));availability.mutate({id:activeId,blockDates,unblockDates},{onSuccess:()=>{setSelected([]);availabilityQuery.refetch();}});};
 return <><PageHeader eyebrow="AVAILABILITY" title="Calendar" description="Dates from today are available by default. Bookings and dates you block are unavailable to guests."/>
 {propertiesQuery.isError?<ErrorState error={propertiesQuery.error} onRetry={()=>propertiesQuery.refetch()}/>:propertiesQuery.isPending?<Panel><div className="state-box">Loading your properties…</div></Panel>:!properties.length?<Panel><EmptyState title="Create a property to manage dates"/></Panel>:<>
 <Panel className="calendar-toolbar"><label>Property<select value={activeId||""} onChange={e=>{setPropertyId(e.target.value);setSelected([])}}>{properties.map(p=><option key={p._id} value={p._id}>{p.title}</option>)}</select></label><div><Button variant="outline" aria-label="Previous month" onClick={()=>{setSelected([]);setMonth(d=>new Date(d.getFullYear(),d.getMonth()-1,1))}}><ChevronLeft size={17}/></Button><b>{month.toLocaleDateString(undefined,{month:"long",year:"numeric"})}</b><Button variant="outline" aria-label="Next month" onClick={()=>{setSelected([]);setMonth(d=>new Date(d.getFullYear(),d.getMonth()+1,1))}}><ChevronRight size={17}/></Button></div></Panel>
 {availabilityQuery.isError?<ErrorState error={availabilityQuery.error} onRetry={()=>availabilityQuery.refetch()}/>:availabilityQuery.isPending?<Panel><div className="state-box">Checking bookings and availability…</div></Panel>:<Panel><div className="host-calendar"><div className="calendar-weekdays">{["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d=><span key={d}>{d}</span>)}</div><div className="calendar-days">{days.map((date,i)=>{if(!date)return <span key={`blank-${i}`}/>;const value=iso(date),isBlocked=blocked.has(value),isBooked=booked.has(value),past=value<iso(new Date()),isSelected=selected.includes(value);return <button key={value} disabled={past||isBooked} className={`${isBlocked?"is-blocked":""} ${isBooked?"is-booked":""} ${isSelected?"is-selected":""}`} onClick={()=>toggle(value)}><span>{date.getDate()}</span><small>{past?"Past":isBooked?"Booked":isBlocked?"Blocked":"Available"}</small></button>})}</div></div><div className="calendar-actions"><span>{selected.length?`${selected.length} date${selected.length===1?"":"s"} selected`:"Select available dates to block or reopen"}</span><Button disabled={!selected.length||availability.isPending} onClick={save}>{availability.isPending?"Saving…":"Save availability"}</Button></div>{availability.isError&&<p className="field-error" role="alert">{availability.error?.response?.data?.message||availability.error.message}</p>}</Panel>}
 </>}
 </>;
}
