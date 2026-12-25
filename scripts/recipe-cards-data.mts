// Prints the menu drinks as JSON for scripts/recipe-cards-pdf.py, which lays them out as bar cards.
import { MENU_DRINKS } from "../src/data/menu-drinks";

process.stdout.write(JSON.stringify(MENU_DRINKS.map(({ name, line, serve, rows, method }) => ({ name, line, serve, rows, method }))));
