export const safeBool = (v: unknown, def = false) =>
  v === true || v === 'true' || v === 1 ? true :
  v === false || v === 'false' || v === 0 ? false :
  Boolean(def);
