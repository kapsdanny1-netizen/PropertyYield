"use client";
import { useState } from "react";
import { toast } from "sonner";
import type { EmailMessage, SafeUser } from "@/types";
import { Button } from "@/components/ui/button";

export function InboxClient({ initialEmails, userEmail }: { initialEmails: EmailMessage[]; userEmail: string; notificationPrefs: SafeUser["notificationPrefs"] }) {
  const [emails,setEmails]=useState(initialEmails); const [selected,setSelected]=useState<EmailMessage|null>(null); const [filter,setFilter]=useState("ALL");
  async function mark(id?: string) { try { const res=await fetch('/api/notifications',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(id?{id}:{})}); const data=await res.json(); if(!res.ok) throw new Error(data.error); setEmails(data.emails); window.dispatchEvent(new Event('py:notifications-updated')); } catch(e) {toast.error('Could not update notifications');} }
  const visible=emails.filter(e=>filter==='ALL'||(filter==='UNREAD'?!e.readAt:e.category===filter));
  return <main className="container py-12 min-h-screen"><h1 className="font-display text-4xl font-bold">Notifications &amp; Emails</h1><p className="mt-2 text-muted-foreground">Simulated outbox for {userEmail}. Messages are not necessarily delivered externally.</p><div className="my-6 flex flex-wrap gap-2"><Button variant="outline" onClick={()=>mark()}>Mark all read</Button>{['ALL','UNREAD',...Array.from(new Set(emails.map(e=>e.category)))].map(x=><Button key={x} size="sm" variant={filter===x?'default':'outline'} onClick={()=>setFilter(x)}>{x}</Button>)}</div><div className="grid gap-5 md:grid-cols-2"><div className="space-y-2">{visible.length===0&&<p>No messages found.</p>}{visible.map(e=><button key={e.id} onClick={()=>{setSelected(e);if(!e.readAt)mark(e.id)}} className="glass-card block w-full rounded-xl p-4 text-left"><span className="font-bold">{!e.readAt?'● ':''}{e.subject}</span><p className="text-xs text-muted-foreground">{e.category} · {new Date(e.sentAt).toLocaleString()}</p></button>)}</div><div className="glass-card rounded-xl p-6">{selected?<><h2 className="text-xl font-bold">{selected.subject}</h2><p className="mt-5 whitespace-pre-wrap text-sm">{selected.body}</p></>:<p>Select a message to read it.</p>}</div></div></main>
}
