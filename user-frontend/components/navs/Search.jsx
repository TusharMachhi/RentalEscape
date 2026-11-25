"use client";

import React, { useState } from "react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "../ui/input-group";
import { Search as SearchIcon, MapPin, X } from "lucide-react";

const Search = () => {
  const [search, setSearch] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!search.trim()) return;
  };

  return (
    <form onSubmit={handleSubmit} className=" w-full md:w-[65%] md:mx-auto">
      <InputGroup className="w-full h-11 my-4  md:px-2  ">
        <InputGroupAddon align="inline-start">
          <MapPin className="size-5 text-[#DA1249]" strokeWidth={2.5} />
        </InputGroupAddon>

        <InputGroupInput
          type="search"
          placeholder="Search your destination"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="[&::-webkit-search-cancel-button]:appearance-none"
        />

        {search && (
          <InputGroupAddon align="inline-end">
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#DA1249] text-white hover:bg-[#b42261] cursor-pointer"
            >
              <X size={12} strokeWidth={3} />
            </button>
          </InputGroupAddon>
        )}

        <InputGroupAddon align="inline-end">
          <InputGroupButton
            type="submit"
            variant="default"
            aria-label="Search destinations"
            className="size-8 shrink-0 rounded-full bg-[#DA1249] text-white hover:bg-[#b42261] cursor-pointer "
          >
            <SearchIcon className="size-4 " strokeWidth={2.5} />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </form>
  );
};

export default Search;
