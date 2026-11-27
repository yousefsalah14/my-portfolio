import { Fragment } from "react";

export function SectionHeading({ id, className, children }: {
  id: string;
  className?: string;
  children: string;
}) {
  return (
    <h2 id={id} className={className} data-scroll-heading>
      {children.split(" ").map((word, index) => (
        <Fragment key={`${word}-${index}`}>
          {index > 0 && " "}
          <span data-scroll-mask><span data-reveal="heading">{word}</span></span>
        </Fragment>
      ))}
    </h2>
  );
}
