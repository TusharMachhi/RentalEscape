import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown, ChevronUp } from "lucide-react";

export function Select({ children, ...props }) { return <SelectPrimitive.Root {...props}>{children}</SelectPrimitive.Root>; }
export const SelectGroup = SelectPrimitive.Group;
export function SelectTrigger({ children, className = "", ...props }) { return <SelectPrimitive.Trigger className={`select-control radix-select-trigger ${className}`} {...props}>{children}<SelectPrimitive.Icon><ChevronDown size={14}/></SelectPrimitive.Icon></SelectPrimitive.Trigger>; }
export const SelectValue = SelectPrimitive.Value;
export function SelectContent({ children, ...props }) { return <SelectPrimitive.Portal><SelectPrimitive.Content className="select-content" position="popper" {...props}><SelectPrimitive.ScrollUpButton className="select-scroll"><ChevronUp size={14}/></SelectPrimitive.ScrollUpButton><SelectPrimitive.Viewport>{children}</SelectPrimitive.Viewport><SelectPrimitive.ScrollDownButton className="select-scroll"><ChevronDown size={14}/></SelectPrimitive.ScrollDownButton></SelectPrimitive.Content></SelectPrimitive.Portal>; }
export function SelectItem({ children, ...props }) { return <SelectPrimitive.Item className="select-item" {...props}><SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText><SelectPrimitive.ItemIndicator><Check size={14}/></SelectPrimitive.ItemIndicator></SelectPrimitive.Item>; }
