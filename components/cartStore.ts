"use client";import {useEffect,useState} from 'react';
export type CartItem={id:string;qty:number};const key='sleek-cart';
export function read():CartItem[]{try{return JSON.parse(localStorage.getItem(key)||'[]')}catch{return []}}
export function write(items:CartItem[]){localStorage.setItem(key,JSON.stringify(items));window.dispatchEvent(new Event('sleek-cart'))}
export function add(id:string,qty:number){const items=read();const x=items.find(i=>i.id===id);if(x)x.qty+=qty;else items.push({id,qty});write(items)}
export function useCart(){const [items,set]=useState<CartItem[]>([]);useEffect(()=>{const f=()=>set(read());f();window.addEventListener('sleek-cart',f);return()=>window.removeEventListener('sleek-cart',f)},[]);return items}
