// Photos are served by Unsplash, which resizes them from the URL.
export const productImage = (url, size = 400) =>
  url ? `${url}?auto=format&fit=crop&w=${size}&h=${size}&q=75` : undefined;
