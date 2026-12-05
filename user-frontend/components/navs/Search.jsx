"use client";

import { useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { MapPin, Search as SearchIcon, X } from "lucide-react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "../ui/input-group";

export default function Search() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";
  const paramsString = searchParams.toString();
  const submit = (value) => {
    const params = new URLSearchParams(
      typeof window === "undefined" ? paramsString : window.location.search,
    );
    const previous = params.get("q") || "";
    if (value.trim()) params.set("q", value.trim());
    else params.delete("q");
    if (previous !== value.trim()) params.delete("bbox");
    params.delete("page");
    const next = params.toString();
    router.push(`/search${next ? `?${next}` : ""}`);
  };
  const replaceQuery = (value) => {
    const params = new URLSearchParams(
      typeof window === "undefined" ? paramsString : window.location.search,
    );
    const previous = params.get("q") || "";
    if (value.trim()) params.set("q", value.trim());
    else params.delete("q");
    if (previous !== value.trim()) params.delete("bbox");
    params.delete("page");
    const next = params.toString();
    router.replace(`/search${next ? `?${next}` : ""}`, { scroll: false });
  };
  return (
    <SearchInput
      key={`${pathname}:${query}`}
      initialValue={query}
      pathname={pathname}
      onSubmit={submit}
      onReplace={replaceQuery}
      onNavigate={() => router.push("/search")}
    />
  );
}

function SearchInput({
  initialValue,
  pathname,
  onSubmit,
  onReplace,
  onNavigate,
}) {
  const [value, setValue] = useState(initialValue);
  const timer = useRef(null);
  const clear = () => {
    setValue("");
    clearTimeout(timer.current);
    if (pathname === "/search") onReplace("");
    else onNavigate();
  };
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(value);
      }}
      className="mx-auto w-full md:w-[65%]"
    >
      <InputGroup className="my-3 h-11 w-full md:px-2">
        <InputGroupAddon align="inline-start">
          <MapPin className="size-5 text-[#DA1249]" strokeWidth={2.5} />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          placeholder="Search by property name"
          aria-label="Search by property name"
          value={value}
          onChange={(event) => {
            const next = event.target.value;
            setValue(next);
            clearTimeout(timer.current);
            if (pathname === "/search")
              timer.current = setTimeout(() => onReplace(next), 450);
          }}
          className="[&::-webkit-search-cancel-button]:appearance-none"
        />
        {value && (
          <InputGroupAddon align="inline-end">
            <button
              type="button"
              onClick={clear}
              aria-label="Clear property search"
              className="grid size-5 place-items-center rounded-full bg-[#DA1249] text-white"
            >
              <X size={12} strokeWidth={3} />
            </button>
          </InputGroupAddon>
        )}
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            type="submit"
            variant="default"
            aria-label="Search properties"
            className="size-8 shrink-0 rounded-full bg-[#DA1249] text-white hover:bg-[#b42261]"
          >
            <SearchIcon className="size-4" strokeWidth={2.5} />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </form>
  );
}
