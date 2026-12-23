/**
 * The reason list and the form sit in different components, so a row that
 * chooses a request type says so on the window rather than through props
 * threaded across the page. The form listens, selects the type and puts the
 * cursor in the message field; the anchor does the scrolling.
 *
 * Named like the cart's own event so there is one convention for this.
 */
export const CONTACT_TYPE_EVENT = "thebase:contact-type";

export type ContactTypeKey = "order" | "existing-order" | "other";
