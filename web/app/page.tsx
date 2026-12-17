import { redirect } from "next/navigation";
import { CARTS_PATH } from "@/lib/auth/paths";

export default function Home() {
  redirect(CARTS_PATH);
}
