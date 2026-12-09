import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Escape from a Fábrica — jogo de Bruno Leal",
  description: "Jogo de tiro em primeira pessoa estilo anos 90 no navegador: escape de uma fábrica dominada por robôs com espada, rebitadora e escopeta.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
