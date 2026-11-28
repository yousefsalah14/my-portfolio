"use client";

import { Helmet } from "react-helmet-async";

export function SearchDescription({ description }: { description: string }) {
  return (
    <Helmet>
      <meta name="description" content={description} />
    </Helmet>
  );
}
