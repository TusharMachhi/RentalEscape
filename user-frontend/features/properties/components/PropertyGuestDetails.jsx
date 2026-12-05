import React from "react";

const Propertyguset = ({
  maxGuest,
  bedrooms,
  bathrooms,
  beds,
  category,
  property,
}) => {
  return (
    <>
      <div className="py-5">
        <h2 className="text-xl font-semibold leading-tight text-[#222222]">
          Entire {category?.name || "property"} in {property.city}
        </h2>

        <p className="mt-1 text-base font-normal text-[#222222]">
          {[
            `${maxGuest} guests`,
            `${bedrooms} bedrooms`,
            `${beds} beds`,
            `${bathrooms} bathrooms`,
          ].join(" · ")}
        </p>
      </div>
    </>
  );
};

export default Propertyguset;
