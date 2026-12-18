/** payment choices offered at checkout; both are paid when the order arrives */
export const checkoutMethods = ["Cash on delivery", "UPI"] as const;
export type CheckoutMethod = (typeof checkoutMethods)[number];
