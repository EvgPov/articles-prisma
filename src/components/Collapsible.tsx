"use client";

import { type ReactNode, useState } from "react";
import styles from "./Collapsible.module.css";

export default function Collapsible({
  preview,
  children,
}: {
  preview: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <p>{open ? children : preview}</p>
      <button
        type="button"
        className={styles.toggle}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? "Свернуть" : "Читать полностью"}
      </button>
    </div>
  );
}
