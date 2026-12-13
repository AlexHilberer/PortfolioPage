import type { IconName } from "../components/Icons";

/**
 * Accordion categories of the project section. A category is only rendered
 * when at least one project uses it. To add one (for example "platform"),
 * add a line here, `projects.categories.<id>.title` in every locale and set
 * `category: "<id>"` on the projects that belong to it.
 */
export const categories: { id: string; icon: IconName; order: number }[] = [
  { id: "ai", icon: "aisystems", order: 1 },
  { id: "data", icon: "dataplatforms", order: 2 },
  { id: "software", icon: "selfbuilt", order: 3 }
];
