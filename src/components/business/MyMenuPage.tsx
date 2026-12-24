import { MENU_DRINKS } from "@/data/menu-drinks";
import { MyMenu } from "./MyMenu";

export function MyMenuPage() {
  return <MyMenu drinks={MENU_DRINKS} />;
}
