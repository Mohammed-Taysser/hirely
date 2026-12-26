export const throwFeatureNotSupported = (feature: string): never => {
  throw new Error(
    `Feature API not available in backend yet: ${feature}. Integrate after backend endpoint is added.`,
  );
};
