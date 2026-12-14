import type { ReactNode } from "react";
import { ShoppingApp } from "@/components/layout/ShoppingApp";
export default function Layout({ children }: { children: ReactNode }) { return <ShoppingApp>{children}</ShoppingApp>; }
