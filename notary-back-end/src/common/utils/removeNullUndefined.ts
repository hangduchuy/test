function removeNullUndefined(obj: Record<string, any>): Record<string, any> {
  // Create a new object to hold the cleaned properties
  const cleanedObj: Record<string, any> = {};

  // Iterate over the properties of the object
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      const value = obj[key];

      // Check if the value is an object and not null
      if (value && typeof value === 'object') {
        // Recursively clean the nested object
        const cleanedValue = removeNullUndefined(value);
        // Only add it if it has properties left
        if (Object.keys(cleanedValue).length > 0) {
          cleanedObj[key] = cleanedValue;
        }
      } else if (value !== null && value !== undefined) {
        // Add the property if it's not null or undefined
        cleanedObj[key] = value;
      }
    }
  }

  return cleanedObj;
}
export { removeNullUndefined };
