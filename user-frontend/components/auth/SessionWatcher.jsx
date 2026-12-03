"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { clearUser } from "@/store/index.js";
export default function SessionWatcher(){const router=useRouter();const dispatch=useDispatch();useEffect(()=>{const onExpired=()=>{dispatch(clearUser());router.replace("/login?expired=1")};window.addEventListener("user:session-expired",onExpired);return()=>window.removeEventListener("user:session-expired",onExpired)},[dispatch,router]);return null}
